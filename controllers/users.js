const User = require("../models/user.js");

module.exports.renderSignUp = (req, res) => {
  res.render("users/signup.ejs");
};

module.exports.renderLogin = (req, res) => {
    res.render("users/login.ejs");
}

module.exports.signUp = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const newUser = new User({
      email: email,
      username: username,
    });
    const registeredUser = await User.register(newUser, password);
    console.log(registeredUser);
    req.logIn(registeredUser, (err) => {
      if(err) {
        return next(err);
      }
    req.flash("success", "Registration successfull");
    res.redirect("/listings");
    })

  } catch (e) {
    console.log(e);
    req.flash("error", e.message);
    res.redirect("/signUp");
  }
};

module.exports.login = async (req, res) => {
    console.log(req.body);
    req.flash('success', 'Welcome back to wanderlust'); 
    let redirectUrl = res.locals.redirectUrl || "/listings";
    res.redirect(redirectUrl);
};

module.exports.logout =  (req, res, next) => {
  req.logOut((err) => {
    if (err) {
      next(err);
    }
    req.flash("success", "logged out");
    res.redirect("/listings");
})
};