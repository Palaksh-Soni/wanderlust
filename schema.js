// To validate server side
// this is not a mongoose schema

const joi = require("joi");

module.exports.listingSchema = joi.object({
  // Whenever a request comes a listing object must be present
  listing: joi.object({
      title: joi.string().required(),
      description: joi.string().required(),
      location: joi.string().required(),
      country: joi.string().required(),
      price: joi.number().required().min(0),
      image: joi.object({
        filename: joi.string().allow(""),
        url: joi.string().allow("", null),
      }),
    }).required(),
});

module.exports.reviewSchema = joi.object({
  review: joi.object({
    rating: joi.number().required().min(1).max(5),
    comment: joi.string().required(),
  }).required()
})