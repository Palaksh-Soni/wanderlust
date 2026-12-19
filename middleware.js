const Listing = require("./models/listing.js")
const Review = require("./models/reviews.js");
const { listingSchema, reviewSchema } = require("./schema.js");
const expressError = require("./utils/expressError.js");

function transformImage(listing) {
  if (typeof listing.image === "string") {
    listing.image = {
      filename: listing.image.split("/").pop(),
      url: listing.image,
    };
  }
  return listing;
}

module.exports.isLoggedIn = (req, res, next) => {
  if(!req.isAuthenticated()) {
    req.session.redirectUrl = req.originalUrl;
    req.flash("error", "Login to continue");
    return res.redirect("/login");
  }
  next();
}

module.exports.saveRedirectUrl = (req, res, next) => {
  if(req.session && req.session.redirectUrl){
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();
}

module.exports.isOwner = async (req, res, next) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);
    if(!listing.owner._id.equals(res.locals.currentUser._id)) {
      req.flash("error", "you are not the owner of the listing");
      return res.redirect(`/listings/${id}`);
    }
    next();
}


module.exports.validateListing = function (req, res, next) {
  req.body.listing = transformImage(req.body.listing);
  let { error } = listingSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    console.log(errMsg);
    throw new expressError(400, errMsg);
  } else {
    next();
  }
}

module.exports.validateReview = function(req, res, next) {
  let { error } = reviewSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    console.log(errMsg);
    throw new expressError(400, errMsg);
  } else {
    next();
  }
}

module.exports.isReviewAuthor = async (req, res, next) => {
    let { reviewId, id } = req.params;
    let review = await Review.findById(reviewId);
    if(!review.author.equals(res.locals.currentUser._id)) {
      req.flash("error", "you are not the author of this review");
      return res.redirect(`/listings/${id}`);
    }
    next();
}