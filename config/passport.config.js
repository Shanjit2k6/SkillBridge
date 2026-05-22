const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;
const db = require('./db');
const { sendWelcomeEmail } = require('../utils/email.service');

// Serialize user for session
passport.serializeUser((user, done) => {
    done(null, user.user_id);
});

// Deserialize user from session
passport.deserializeUser((id, done) => {
    db.query("SELECT * FROM users WHERE user_id = ?", [id], (err, results) => {
        if (err) return done(err);
        done(null, results[0]);
    });
});

// Google OAuth Strategy
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL || "http://localhost:5000/api/auth/google/callback"
},
    async (accessToken, refreshToken, profile, done) => {
        try {
            const email = profile.emails[0].value;
            const full_name = profile.displayName;
            const profile_picture = profile.photos[0]?.value || null;

            // Check if user exists
            db.query("SELECT * FROM users WHERE email = ?", [email], (err, results) => {
                if (err) return done(err);

                if (results.length > 0) {
                    // User exists, update profile picture if available
                    const user = results[0];
                    if (profile_picture && !user.profile_picture) {
                        db.query("UPDATE users SET profile_picture = ? WHERE user_id = ?",
                            [profile_picture, user.user_id], (updateErr) => {
                                if (updateErr) console.error("Error updating profile picture:", updateErr);
                            });
                    }
                    return done(null, user);
                } else {
                    // Create new user
                    db.query(
                        "INSERT INTO users (full_name, email, password, role, profile_picture, oauth_provider, oauth_id) VALUES (?, ?, ?, ?, ?, ?, ?)",
                        [full_name, email, 'oauth_user', 'freelancer', profile_picture, 'google', profile.id],
                        (insertErr, result) => {
                            if (insertErr) return done(insertErr);

                            db.query("SELECT * FROM users WHERE user_id = ?", [result.insertId], (selectErr, newUser) => {
                                if (selectErr) return done(selectErr);
                                const user = newUser[0];
                                // Send welcome email for new OAuth user
                                sendWelcomeEmail(user.email, user.full_name);
                                return done(null, { ...user, isNewUser: true });
                            });
                        }
                    );
                }
            });
        } catch (error) {
            return done(error);
        }
    }
));

// Facebook OAuth Strategy
passport.use(new FacebookStrategy({
    clientID: process.env.FACEBOOK_APP_ID,
    clientSecret: process.env.FACEBOOK_APP_SECRET,
    callbackURL: process.env.FACEBOOK_CALLBACK_URL || "http://localhost:5000/api/auth/facebook/callback",
    profileFields: ['id', 'displayName', 'emails', 'photos']
},
    async (accessToken, refreshToken, profile, done) => {
        try {
            const email = profile.emails?.[0]?.value;
            console.log(`[OAuth] Facebook Profile received for ${profile.displayName}:`, { 
                id: profile.id, 
                email: email,
                hasEmails: !!profile.emails 
            });

            if (!email) {
                console.error("[OAuth] Facebook did not provide an email address. Check app permissions.");
                return done(new Error("No email provided by Facebook. Please ensure you share your email with the app."));
            }

            const full_name = profile.displayName;
            const profile_picture = profile.photos?.[0]?.value || null;

            // Check if user exists
            db.query("SELECT * FROM users WHERE email = ?", [email], (err, results) => {
                if (err) return done(err);

                if (results.length > 0) {
                    // User exists, update profile picture if available
                    const user = results[0];
                    if (profile_picture && !user.profile_picture) {
                        db.query("UPDATE users SET profile_picture = ? WHERE user_id = ?",
                            [profile_picture, user.user_id], (updateErr) => {
                                if (updateErr) console.error("Error updating profile picture:", updateErr);
                            });
                    }
                    return done(null, user);
                } else {
                    // Create new user
                    db.query(
                        "INSERT INTO users (full_name, email, password, role, profile_picture, oauth_provider, oauth_id) VALUES (?, ?, ?, ?, ?, ?, ?)",
                        [full_name, email, 'oauth_user', 'freelancer', profile_picture, 'facebook', profile.id],
                        (insertErr, result) => {
                            if (insertErr) return done(insertErr);

                            db.query("SELECT * FROM users WHERE user_id = ?", [result.insertId], (selectErr, newUser) => {
                                if (selectErr) return done(selectErr);
                                const user = newUser[0];
                                // Send welcome email for new OAuth user
                                sendWelcomeEmail(user.email, user.full_name);
                                return done(null, { ...user, isNewUser: true });
                            });
                        }
                    );
                }
            });
        } catch (error) {
            return done(error);
        }
    }
));

module.exports = passport;
