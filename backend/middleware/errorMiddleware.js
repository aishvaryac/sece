const errorHAndler=(err,req,res,next)=>{
    console.log(err.stack);
    res.status(err.statusCode||500).json({
        msg:err.message||"Internal server error "
    })
}
module.exports=errorHAndler