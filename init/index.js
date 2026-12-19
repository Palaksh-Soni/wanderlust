const mongoose = require("mongoose");
let { data } = require("./data.js");
const Listing = require("../models/listing.js");

async function main() {
    await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");
}

const initDb = async () => {
    await Listing.deleteMany({});

    data = data.map((obj) => ({
        ...obj,
        owner: "6b1ec6144e8bec57f822587e",
    }));

    await Listing.insertMany(data);

    console.log("data initialised");
};

main()
    .then(async () => {
        console.log("connected to Db");
        await initDb();
        await mongoose.connection.close();
    })
    .catch((error) => {
        console.log(error);
    });
