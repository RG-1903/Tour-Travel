const mongoose = require('mongoose');
require('dotenv').config();

// Import your models
const Package = require('./models/package.model');
const ClientRequest = require('./models/request.model');
const Testimonial = require('./models/testimonial.model');

const seedPackages = [
    { title: "Azure Coast of Santorini", location: "Santorini, Greece", price: 1850, duration: "7 Days", rating: 4.9, image: "https://placehold.co/600x400/3b82f6/ffffff?text=Santorini", type: "Relaxation", description: "Experience the iconic blue domes, stunning sunsets, and volcanic beaches of Santorini. This package includes a luxury villa stay, a private catamaran cruise, and a wine tasting tour.", highlights: ["Caldera Views", "Sunset Cruise", "Local Wine Tasting", "Black Sand Beaches"] },
    { title: "Kyoto's Autumn Whisper", location: "Kyoto, Japan", price: 2400, duration: "8 Days", rating: 4.8, image: "https://placehold.co/600x400/ef4444/ffffff?text=Kyoto", type: "Cultural", description: "Immerse yourself in the ancient culture of Kyoto during the breathtaking autumn season. Visit historic temples, walk through bamboo forests, and experience a traditional tea ceremony.", highlights: ["Kinkaku-ji Temple", "Arashiyama Bamboo Grove", "Gion District Geishas", "Traditional Tea Ceremony"] },
    { title: "Serengeti Great Migration", location: "Tanzania, Africa", price: 3500, duration: "10 Days", rating: 5.0, image: "https://placehold.co/600x400/f97316/ffffff?text=Serengeti", type: "Adventure", description: "Witness one of nature's most spectacular events on a safari through the Serengeti. Stay in luxury lodges and experience unparalleled wildlife viewing with expert guides.", highlights: ["Wildebeest Migration", "Big Five Safari", "Luxury Tented Camps", "Hot Air Balloon Ride"] },
];

const seedTestimonials = [
    { name: "Emily Carter", feedback: "The Santorini trip was a dream! Voyage handled everything flawlessly." },
    { name: "Michael Chen", feedback: "Our family adventure in Tanzania was the trip of a lifetime." },
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB connected for seeding...');

        // Clear existing data
        await Package.deleteMany({});
        await Testimonial.deleteMany({});
        await ClientRequest.deleteMany({}); // Also clearing requests for a clean start
        console.log('Cleared existing data.');

        // Insert new data
        await Package.insertMany(seedPackages);
        await Testimonial.insertMany(seedTestimonials);
        console.log('Database seeded successfully!');

    } catch (err) {
        console.error('Error seeding database:', err);
    } finally {
        // Close the connection
        await mongoose.connection.close();
        console.log('MongoDB connection closed.');
    }
};

seedDB();