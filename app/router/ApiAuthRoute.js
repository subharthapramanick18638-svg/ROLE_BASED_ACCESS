const express=require('express');
const router=express.Router();
const adminAuthController=require('../controller/ApiAdminAuthController');
const userAuthController=require('../controller/ApiUserAuthController');
const authCheck=require('../middleware/AuthCheck')

//api Admin
router.post('/admin/register',adminAuthController.adminregister);
router.post('/admin/login',adminAuthController.adminlogin);
router.get('/admin/dashboard',authCheck,adminAuthController.admindashboard);


//api User
router.post('/user/login',userAuthController.login);
router.get('/user/dashboard',authCheck,userAuthController.dashboard);






module.exports=router;