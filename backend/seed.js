require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const products = [
  {
    name: 'Wireless Headphones',
    description: 'High quality wireless headphones with noise cancellation.',
    price: 1999,
    stock: 10,
    image: ''
  },
  {
    name: 'Smart Watch',
    description: 'Feature-rich smartwatch with health tracking.',
    price: 3499,
    stock: 5,
    image: ''
  },
  {
    name: 'Laptop Bag',
    description: 'Durable and stylish laptop bag fits up to 15 inch.',
    price: 799,
    stock: 20,
    image: ''
  },
  {
    name: 'USB-C Hub',
    description: '7-in-1 USB-C hub with HDMI, USB 3.0 and SD card slots.',
    price: 1299,
    stock: 15,
    image: ''
  }
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log('Products inserted successfully!');
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});