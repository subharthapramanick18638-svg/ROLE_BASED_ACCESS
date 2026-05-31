require("dotenv").config();
const express=require('express');
const DbConnection= require('./app/config/Dbcon')
const path=require('path')
const ejs=require('ejs')
const cookieParser= require('cookie-parser')



const app=express();
DbConnection();

//EJS
app.set('view engine','ejs')
app.set('views','views')

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser())
// static folder
app.use(express.static('public'))

const ApiAuthRoute=require('./app/router/ApiAuthRoute');
app.use('/api',ApiAuthRoute);

const EjsAuthRoute=require('./app/router/EjsAuthRoute');
app.use(EjsAuthRoute);




const PORT=1256

app.listen(PORT,()=>{
    console.log(`server is running port ${PORT}`)
});



//remember me not working
//authchecks not working