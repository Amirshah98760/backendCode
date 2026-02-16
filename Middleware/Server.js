const express = require('express');
const app = express();
const port = 3000;


// app.get('/',(req,res)=>{
//     res.send('This is home page ');
// });
// app.get('/about',(req,res)=>{
//     res.send('This is About page ');
// });


app.use((req, res, next) => {
  console.log('Time:',new Date( Date.now()).toISOString());
  next();
});

app.get('/', (req, res) => {
  res.send('Home page');
});


app.listen(port, ()=>{
    console.log('Ther server is listening on port : ', port);
});

