const express = require('express');
const { getUsers, getUser, updateUser } = require('../controllers/users');
const { protect } = require('../middlewares/auth');

const router = express.Router();

router.use(protect); // All user routes require authentication

router.route('/')
    .get(getUsers);

router.route('/:id')
    .get(getUser)
    .put(updateUser);

module.exports = router;
