const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const generatePassword = require('../utils/GeneratePassword');
const transporter = require("../config/EmailConfig")

class AdminAuthController {
    async adminregister(req, res) {
        try {
            const { name, email, role} = req.body

            if (!name || !email || !role) {
                return res.status(400).json({
                    status: false,
                    message: 'All fields are required'
                })
            }

            const existUser = await User.findOne({ email })
            if (existUser) {
                return res.status(400).json({
                    status: false,
                    message: 'User already exist'
                })
            }
            //hash password
            const salt = await bcrypt.genSalt(10)
            const password=generatePassword()
            const hashPassword = await bcrypt.hash(password, salt)
            const user = await User.create({
                name,
                email,
                password: hashPassword
            })
            await transporter.sendMail({
                from: process.env.EMAIL_FROM,
                to: user.email,
                subject: "Your Login Credentials",
                text: `
            Hello ${name},
            
            Your account has been created.
            
            Email: ${email}
            Password: ${password}
            
            Please login and change your password.
            
            Thanks
                `
            })
            return res.status(200).json({
                status: true,
                message: 'Registered successfull and password send your mailbox',
                data: user
            })

        } catch (error) {
            return res.status(500).json({
                status: false,
                message: error.message
            })

        }
    }

    async adminlogin(req, res) {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({
                    status: false,
                    message: "All fields are required",
                });
            }

            const user = await User.findOne({ email });
            console.log("user", user.name);

            if (!user) {
                return res.status(400).json({
                    status: false,
                    message: "User does not exist",
                });
            }

            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.status(400).json({
                    status: false,
                    message: "Password does not match",
                });
            }

            if (user.role == "admin") {
                //token
                const token = jwt.sign(
                    {
                        id: user._id,
                        name: user.name,
                        email: user.email,
                        role: user.role,
                    },
                    process.env.JWT_ADMIN_SECRECT || "ADMINSECRECT",
                    { expiresIn: "10h" },
                );

                return res.status(200).json({
                    status: true,
                    message: "admin logged in successfully",
                    user: {
                        id: user._id,
                        name: user.name,
                        email: user.email,
                        role: user.role,
                    },
                    token: token,
                });
            } else {
                return res.status(400).json({
                    status: false,
                    message: "You are not an admin",
                });
            }
        } catch (error) {
            return res.status(500).json({
                status: false,
                message: error.message,
            });
        }
    }

    async admindashboard(req, res) {
        try {
            return res.status(200).json({
                status: true,
                message: "welcome to admin dashboard",
                user: req.admin,
            });
        } catch (error) {
            return res.status(500).json({
                status: false,
                message: error.message,
            });
        }
    }
}

module.exports = new AdminAuthController();
