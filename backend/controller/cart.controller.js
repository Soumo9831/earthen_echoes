import Cart from '../model/cart.model.js';
import Product from '../model/product.model.js';

export const addItemToCart = async (req, res) => {
  try {
    const { productId, variantId, quantity } = req.body;
    const userId = req.user._id;

    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }
    if (!productId || !quantity || quantity < 1) {
      return res.status(400).json({ message: 'Product ID and quantity are required' });
    }

    const product = await Product.findOne({ id: productId });
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    let cart = await Cart.findOne({ user: userId });
    if (!cart) {
      cart = new Cart({ user: userId, items: [] });
    }

    let itemPrice = product.price;
    let itemName = product.name;
    let itemImage = product.image;
    if (variantId && product.variants?.length > 0) {
      const variant = product.variants.find(v => v.id === variantId);
      if (!variant) {
        return res.status(404).json({ message: 'Variant not found' });
      }
      itemPrice = variant.price;
      itemName = `${product.name} (${variant.name})`;
      itemImage = variant.image || product.image;
    }

    const itemIndex = cart.items.findIndex(item => 
      item.productId === productId && (!variantId || item.variantId === variantId)
    );

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += quantity;
    } else {
      cart.items.push({
        productId,
        variantId: variantId || undefined,
        productName: itemName,
        variantName: variantId ? product.variants.find(v => v.id === variantId)?.name : undefined,
        quantity,
        price: itemPrice,
        image: itemImage
      });
    }

    if (product.no_of_products < quantity) {
      return res.status(400).json({ message: 'Insufficient stock' });
    }
    product.no_of_products -= quantity;
    product.inStock = product.no_of_products > 0;

    await product.save();
    await cart.save();

    res.status(200).json({ message: 'Item added to cart', cart });
  } catch (error) {
    console.error('Error adding to cart:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getCart = async (req, res) => {
  try {
    const userId = req.user._id;
    const cart = await Cart.findOne({ user: userId }).populate('items.productId');
    if (!cart) {
      return res.status(200).json({ message: 'Cart is empty', cart: { items: [] } });
    }
    res.status(200).json({ cart });
  } catch (error) {
    console.error('Error fetching cart:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateCartItem = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const userId = req.user._id;

    if (!productId || !Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: 'Invalid productId or quantity' });
    }

    const session = await Cart.startSession();
    session.startTransaction();

    try {
      const cart = await Cart.findOne({ user: userId }).session(session);
      if (!cart) {
        await session.abortTransaction();
        session.endSession();
        return res.status(404).json({ message: 'Cart not found' });
      }

      const itemIndex = cart.items.findIndex(item => item._id.toString() === productId);
      if (itemIndex === -1) {
        await session.abortTransaction();
        session.endSession();
        return res.status(404).json({ message: 'Item not found in cart' });
      }

      const currentQuantity = cart.items[itemIndex].quantity;
      const quantityDifference = quantity - currentQuantity;

      const product = await Product.findOne({ id: cart.items[itemIndex].productId }).session(session);
      if (!product) {
        await session.abortTransaction();
        session.endSession();
        return res.status(404).json({ message: 'Product not found' });
      }
      if (quantityDifference > 0 && (!product.inStock || product.no_of_products < quantityDifference)) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({ message: 'Insufficient stock for requested quantity' });
      }

      product.no_of_products -= quantityDifference;
      product.inStock = product.no_of_products > 0;
      await product.save({ session });

      cart.items[itemIndex].quantity = quantity;
      await cart.save({ session });

      await session.commitTransaction();
      session.endSession();

      res.status(200).json({ message: 'Cart updated', cart });
    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      throw error;
    }
  } catch (error) {
    console.error('Error updating cart item:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const removeCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.user._id;

    const session = await Cart.startSession();
    session.startTransaction();

    try {
      const cart = await Cart.findOne({ user: userId }).session(session);
      if (!cart) {
        await session.abortTransaction();
        session.endSession();
        return res.status(404).json({ message: 'Cart not found' });
      }

      const itemIndex = cart.items.findIndex(item => item._id.toString() === productId);
      if (itemIndex === -1) {
        await session.abortTransaction();
        session.endSession();
        return res.status(404).json({ message: 'Item not found in cart' });
      }

      const product = await Product.findOne({ id: cart.items[itemIndex].productId }).session(session);
      if (product) {
        product.no_of_products += cart.items[itemIndex].quantity;
        product.inStock = product.no_of_products > 0;
        await product.save({ session });
      }

      cart.items.splice(itemIndex, 1);
      await cart.save({ session });

      await session.commitTransaction();
      session.endSession();

      res.status(200).json({ message: 'Item removed from cart', cart });
    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      throw error;
    }
  } catch (error) {
    console.error('Error removing cart item:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const clearCart = async (req, res) => {
  try {
    const userId = req.user._id;

    const session = await Cart.startSession();
    session.startTransaction();

    try {
      const cart = await Cart.findOne({ user: userId }).session(session);
      if (!cart) {
        await session.abortTransaction();
        session.endSession();
        return res.status(404).json({ message: 'Cart not found' });
      }

      for (const item of cart.items) {
        const product = await Product.findOne({ id: item.productId }).session(session);
        if (product) {
          product.no_of_products += item.quantity;
          product.inStock = product.no_of_products > 0;
          await product.save({ session });
        }
      }

      cart.items = [];
      await cart.save({ session });

      await session.commitTransaction();
      session.endSession();

      res.status(200).json({ message: 'Cart cleared', cart });
    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      throw error;
    }
  } catch (error) {
    console.error('Error clearing cart:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const uploadCartProof = async (req, res) => {
  try {
    const { productId } = req.body;
    const userId = req.user._id;

    if (!req.file) {
      return res.status(400).json({ message: 'Image file is required' });
    }
    if (!productId) {
      return res.status(400).json({ message: 'Product ID is required' });
    }

    const session = await Cart.startSession();
    session.startTransaction();

    try {
      const cart = await Cart.findOne({ user: userId }).session(session);
      if (!cart) {
        await session.abortTransaction();
        session.endSession();
        return res.status(404).json({ message: 'Cart not found' });
      }

      const itemIndex = cart.items.findIndex(item => item._id.toString() === productId);
      if (itemIndex === -1) {
        await session.abortTransaction();
        session.endSession();
        return res.status(404).json({ message: 'Item not found in cart' });
      }

      cart.items[itemIndex].image = `/Uploads/${req.file.filename}`;
      await cart.save({ session });

      await session.commitTransaction();
      session.endSession();

      res.status(200).json({ message: 'Image uploaded successfully', cart });
    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      throw error;
    }
  } catch (error) {
    console.error('Error uploading cart proof:', error);
    res.status(500).json({ message: 'Server error' });
  }
};