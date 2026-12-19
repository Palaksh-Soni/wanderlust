const Listing = require("../models/listing.js");
const geocoding = require("@mapbox/mapbox-sdk/services/geocoding-v6.js");
const token = process.env.MAP_TOKEN;
const geoCodingClient = geocoding({ accessToken: token });

module.exports.index = async (req, res) => {
  const listings = await Listing.find({});
  if (listings.length === 0) {
    return res.render("listings/index.ejs", {
      listings,
      error: ["Listings not available"],
    });
  }
  return res.render("listings/index.ejs", { listings });
};

module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({ path: "reviews", populate: "author" })
    .populate("owner");
  if (!listing) {
    req.flash("error", "Listing doesn't exist");
    return res.redirect("/listings");
  }
  res.render("listings/show.ejs", {
    listing,
    currentUser: res.locals.currentUser,
  });
};

module.exports.createListing = async (req, res, next) => {
  let url = req.file.path;
  let filename = req.file.filename;

  const newListing = new Listing(req.body.listing);

  let location = newListing.location;
  let country = newListing.country;
  console.log(process.env.MAP_TOKEN?.slice(0, 3), process.env.MAP_TOKEN?.length);
  let response = await geoCodingClient
    .forwardGeocode({
      query: `${location}, ${country}`,
      limit: 1,
    })
    .send();

  newListing.owner = req.user._id;
  newListing.image = { url, filename };
  newListing.geometry = response.body.features[0].geometry;
  await newListing.save();
  console.log("LISTING SAVED SUCCESSFULLY:", newListing._id);

  req.flash("success", "New listing created");
  res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing doesn't exist");
    return res.redirect("/listings");
  }

  let originalUrl = listing.image.url;
  let newUrl = originalUrl.replace("/upload", "/upload/h_220,w_220");

  res.render("listings/edit.ejs", { listing, newUrl });
};

module.exports.updateListing = async (req, res) => {
  let { id } = req.params;

  let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });
  if(req.file){
    let url = req.file.path;
    let filename = req.file.filename;
  }

  if (typeof req.file !== undefined) {
    listing.image = { url, filename };
    await listing.save();
  }
  req.flash("success", "Listing updated");
  res.redirect("/listings");
};

module.exports.deletelisting = async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  console.log(deletedListing);
  req.flash("success", "Listing Deleted");
  res.redirect("/listings");
};
