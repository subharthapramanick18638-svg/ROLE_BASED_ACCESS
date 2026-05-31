const User = require('../models/User')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const GeneratePassword = require("../utils/GeneratePassword")
const transporter=require("../config/EmailConfig")

class EjsAuthcontroller {

    async Authcheck(req, res) {
        try {
            if (req.user) {
                next()
            } else {
                res.redirect('/login/page');
            }
        } catch (err) {
            console.log(err)
        }
    }
    async registerpage(req,res){
        return res.render('register',{
            token: req.cookies.token
        })
    }
    async adminregister(req, res) {
        try {
            const { name, email, role} = req.body

            if (!name || !email || !role) {
                console.log('All fields are required');
            }

            const existUser = await User.findOne({ email })
            if (existUser) {
                console.log('User already exist')
            }
            //hash password
            const salt = await bcrypt.genSalt(10)
            const password=GeneratePassword()
            const hashPassword = await bcrypt.hash(password, salt)
            const user = await User.create({
                name,
                email,
                password: hashPassword,
                role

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
            console.log('Registered successfull and password send your mailbox')
            res.redirect('/login/page')


        } catch (error) {
            return res.status(500).json({
                status: false,
                message: error.message
            })

        }
    }
    async loginpage(req, res){
        return res.render('login',{
            token: req.cookies.token
        })
    }

    async login(req, res) {

        try {

            const { email, password, rememberMe } = req.body;

            // CHECK EMPTY FIELD
            if (!email || !password) {

                console.log('All input is required');
                res.redirect('/login/page')
            }

            // FIND USER
            const user = await User.findOne({ email });

            if (!user) {

                console.log('User does not exist')
                res.redirect('/login/page')
            }


            // CHECK PASSWORD
            const isMatch = await bcrypt.compare(
                password,
                user.password
            );

            if (!isMatch) {

                console.log('Password does not match')
                res.redirect('/login/page')
            }

            // CREATE TOKEN
            const token = jwt.sign({

                id: user._id,
                name: user.name,
                email: user.email

            },
                process.env.JWT_SECRET || 'SECRET',
                { expiresIn: '1h' }
            );

            // COOKIE SET
            if (rememberMe) {
                //token cookie
                res.cookie('token', token, {
                    httpOnly: true,
                    maxAge: 7 * 24 * 60 * 60 * 1000
                });
                // email cookie
                res.cookie('useremail', email, {
                    maxAge: 7 * 24 * 60 * 60 * 1000
                });

            } else {
                res.cookie("token", token, {
                    httpOnly: true
                });

            }

            // FIRST LOGIN
            //if (user.isFirstLogin) {

                //return res.redirect('/change-password');
            //}

            // DASHBOARD REDIRECT
            if(user.role==="admin"){
                return res.redirect('/admin/dashboard');
            }
            else if(user.role==="user"){
                return res.redirect('/user/dashboard');
            }
            

        } catch (error) {
            console.log(error);
        }
    }
    async AdminDashboardPage(req, res) {
        return res.render('Admindashboard',{
            token: req.cookies.token,
        });
    }
    async UserDashboardPage(req, res) {

        return res.render('Userdashboard',{
            token: req.cookies.token,
        });
    }

    async Logout(req, res) {
        res.clearCookie('token');
        return res.redirect('/login/page');
    }
    async HomePage(req, res) {

        try {
            // FETCH ALL USERS
            const users = await User.find()
                .sort({ createdAt: -1 });
            // RENDER HOME
            res.render('home', {
                title: 'Home Page',
                token: req.cookies.token || null,
                users
            });

        } catch (error) {
            console.log(error);
            res.send(error.message);
        }
    }
}



module.exports = new EjsAuthcontroller()