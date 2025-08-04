const path = require('path');
const fs = require('fs');
const bcrypt = require('bcrypt');
const { faker } = require('@faker-js/faker');
const { User } = require('../../models');
const { uploadFileToCloudinary } = require('../utils/cloudinary');

function generateEgyptianPhone() {
    const prefixes = ['010', '011', '012', '015'];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const suffix = Array.from({ length: 8 }, () => Math.floor(Math.random() * 10)).join('');
    return prefix + suffix;
}

async function seedUsers() {
    await User.deleteMany({});
    console.log('🧹 Cleared Users collection');

    const usersDir = path.join(__dirname, '..', 'images', 'users');
    const userImages = fs.existsSync(usersDir) ? fs.readdirSync(usersDir) : [];
    const defaultProfile = 'https://placehold.co/200x200.png';

    //admin
    await User.create({
        firstName: 'Site',
        lastName: 'Admin',
        phoneNumber: '01110000000',
        email: 'admin@example.com',
        password: await bcrypt.hash('AdminPass123!', 10),
        role: 'admin',
        isVerified: true,
        profileImage: defaultProfile,
        addresses: []
    });
    console.log('👤 Seeded admin');

    //sellers
    const sellersData = [];
    for (let i = 0; i < 3; i++) {
        const imgFile = userImages[i % userImages.length];
        const imgUrl = imgFile
            ? await uploadFileToCloudinary(path.join(usersDir, imgFile), `seller_${i + 1}`, 'profiles')
            : defaultProfile;

        const addresses = [
            {
                type: 'billing',
                street: faker.location.streetAddress(),
                city: faker.location.city(),
                governerate: faker.location.state(),
                isDefault: true
            },
            {
                type: 'shipping',
                street: faker.location.secondaryAddress(),
                city: faker.location.city(),
                governerate: faker.location.state(),
                isDefault: false
            }
        ];

        sellersData.push({
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            phoneNumber: generateEgyptianPhone(),
            email: faker.internet.email(),
            password: await bcrypt.hash('SellerPass123!', 10),
            role: 'seller',
            isVerified: false,
            profileImage: imgUrl,
            addresses,
            sellerInfo: {
                storeName: faker.company.name(),
                description: faker.company.catchPhrase(),
                bankDetails: { iban: faker.finance.iban() },
                approvalStatus: 'pending'
            }
        });
    }
    const sellers = await User.insertMany(sellersData);
    console.log(`👤 Seeded ${sellers.length} sellers`);

    //clients
    const clientsData = [];
    for (let i = 0; i < 10; i++) {
        const imgFile = userImages[(i + 3) % userImages.length];
        const imgUrl = imgFile
            ? await uploadFileToCloudinary(path.join(usersDir, imgFile), `client_${i + 1}`, 'profiles')
            : defaultProfile;

        const addresses = [
            {
                type: 'shipping',
                street: faker.location.streetAddress(),
                city: faker.location.city(),
                governerate: faker.location.state(),
                isDefault: true
            }
        ];

        clientsData.push({
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            phoneNumber: generateEgyptianPhone(),
            email: faker.internet.email(),
            password: await bcrypt.hash('ClientPass123!', 10),
            role: 'client',
            isVerified: false,
            profileImage: imgUrl,
            addresses
        });
    }
    const clients = await User.insertMany(clientsData);
    console.log(`👤 Seeded ${clients.length} clients`);

    return { sellers, clients };
}

module.exports = seedUsers;
