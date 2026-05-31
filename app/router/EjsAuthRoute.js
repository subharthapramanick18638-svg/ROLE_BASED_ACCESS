const express=require('express');
const EjsAuthController=require('../controller/EjsAuthController');
const AuthCookie=require('../middleware/AuthCookie')
const router=express.Router()

router.get('/register/page',EjsAuthController.registerpage)
router.post('/register',EjsAuthController.adminregister)
router.get('/login/page',EjsAuthController.loginpage)
router.post('/login',EjsAuthController.login)
router.get('/admin/dashboard',AuthCookie,EjsAuthController.AdminDashboardPage)
router.get('/user/dashboard',AuthCookie,EjsAuthController.UserDashboardPage)









module.exports=router;