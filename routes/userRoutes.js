const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const validate = require('../middlewares/validate');
const userSchema = require('../validators/userValidator');


router.post('/users',validate(userSchema),userController.createUser);
router.post('/usersvalue', userController.getUsers);
router.put('/users/:id',userController.updateUsers);
router.delete('/users/:id',userController.deleteUsers) ;
//router.put('/bulk-update',userController.bulkUpdateUsers);
//router.post('/bulk-users',userController.bulkCreateUsers);


module.exports = router;
