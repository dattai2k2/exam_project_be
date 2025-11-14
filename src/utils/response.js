const messRespon = require("../constant/messRespon");

exports.success = (res, data = {}, message = 'Success',code = messRespon.SUCCESS_RESPONE, statusCode = 200) => {
    return res.status(statusCode).json({
        message,
        data,
        code,
        statusCode
    });
};

exports.error = (res, message = 'Something went wrong', statusCode = 500, errors = null) => {
    return res.status(statusCode).json({
        success: false,
        message,
        errors
    });
};

exports.paginate = (
    res,
    data = [],
    total = 0,
    page = 1,
    limit = 10,
    message = 'Success',
    statusCode = 200
) => {
    const totalPages = Math.ceil(total / limit);

    return res.status(statusCode).json({
        success: true,
        message,
        meta: {
            total,
            page,
            limit,
            totalPages
        },
        data
    });
};
