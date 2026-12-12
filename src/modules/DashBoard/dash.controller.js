const { Err } = require("../../utils/errorHandling")
const tripmodel = require("../Trip/trip.model");
const drivermodel = require("../driver/driver.model");
const XLSX = require("xlsx");
const ExcelJS = require("exceljs");

const GetDriverData = Err(async (req, res) => {
    const { driver, calender, search, skip, limit } = req.query;

    const query = {}


    if (search) {
        query.$or = [
            { driverName: { $regex: search, $options: "i" } },
        ]
    }

    if (calender) {

        // const dates = calender.split(",");
        // query.date = { $in: dates }

        const [year, monthNumber] = calender.split("-");

        const startDate = `${year}-${monthNumber}-01`;

        // Next month
        const nextMonth = new Date(
            Number(year),
            Number(monthNumber),
            1
        );
        const endDate =
            `${nextMonth.getFullYear()}-${String(
                nextMonth.getMonth() + 1
            ).padStart(2, "0")}-01`;

        query.date = {
            $gte: startDate,
            $lt: endDate
        }


    }

    if (driver) {
        query.driverName = {
            $regex: driver,
            $options: "i"
        }
    }

    let Driverdata = []
    let total = 0;
    if (driver) {


        Driverdata = await tripmodel.aggregate([
            {
                $match: query
            },
            {
                $group: {
                    _id: {
                        vehicleNumber: "$vehicleNumber",
                        route: "$route"
                    },
                    TotalSalary: {
                        $sum: "$payroll.TotalSalary"
                    },
                    DieselUsed: {
                        $sum: {
                            $convert: {
                                input: "$DieselUsed",
                                to: "double",
                                onError: 0,
                                onNull: 0
                            }
                        }
                    },

                    TotalTrip: {
                        $sum: 1
                    },
                    TripAmount: {
                        $first: "$payroll.tripSalary"
                    },
                    OnTimeIncentive: {
                        $first: "$payroll.TripIncentiveAmount"
                    },
                    OnLateCharge: {
                        $first: "$payroll.TripLateCharge"
                    },
                    Refund: {
                        $sum: {
                            $convert: {
                                input: "$refundedamount",
                                to: "double",
                                onError: 0,
                                onNull: 0
                            }
                        }
                    },

                    totalOnTime: {
                        $sum: {
                            $cond: [
                                { $eq: ["$payroll.tripStatus", "Early"] },
                                1,
                                0
                            ]
                        }

                    },
                    totalLate: {
                        $sum: {
                            $cond: [
                                { $eq: ["$payroll.tripStatus", "Late"] },
                                1,
                                0
                            ]
                        }
                    },
                    TotalLateDeduction: {
                        $sum: "$payroll.penalty"
                    }
                }
            },
            {
                $group: {
                    _id: "$_id.vehicleNumber",
                    routes: {
                        $push: {
                            route: "$_id.route",
                            TotalSalary: "$TotalSalary",
                            DieselUsed: "$DieselUsed",
                            TotalTrip: "$TotalTrip",
                            TripAmount: "$TripAmount",
                            OnTimeIncentive: "$OnTimeIncentive",
                            OnLateCharge: "$OnLateCharge",
                            Refund: "$Refund",
                            totalOnTime: "$totalOnTime",
                            totalLate: "$totalLate",
                            TotalLateDeduction: "$TotalLateDeduction"
                        }
                    }
                }
            },

        ]);

    } else {

        Driverdata = await tripmodel.aggregate([
            {
                $match: query
            },
            {
                $group: {
                    _id: "$driverName",
                    TotalTrip: {
                        $sum: 1
                    },
                    TotalSalary: {
                        $sum: "$payroll.TotalSalary"
                    },
                    TotalVehicles: {
                        $addToSet: "$vehicleNumber"
                    },
                    TotalRoute: {
                        $addToSet: "$route"
                    },
                    Late: {
                        $sum: {
                            $cond: [
                                { $eq: ["$payroll.tripStatus", "Late"] },
                                1,
                                0
                            ]
                        }
                    },
                    OnTime: {
                        $sum: {
                            $cond: [
                                { $eq: ["$payroll.tripStatus", "Early"] },
                                1,
                                0
                            ]
                        }
                    }
                }
            },
            {
                $skip: Number(skip)
            },
            {
                $limit: Number(limit)
            },

        ])
        const totalDocument = await tripmodel.aggregate([
            {
                $match: query
            },
            {
                $group: {
                    _id: "$driverName",
                }
            }
        ])
        total = totalDocument.length
    }

    res.status(200).json({ message: "ok", data: Driverdata, total })
})

const GetAllDriver = Err(async (req, res) => {
    const getAllData = await drivermodel.find({}, { driverName: true });
    res.status(200).json({ message: "ok", data: getAllData })
})


const GetDriverReports = Err(async (req, res) => {

    const query = {}
    const { calender } = req.query;

    if (calender) {
        // const dates = calender.split(",");
        // query.date = { $in: dates }

        const [year, monthNumber] = calender.split("-");

        const startDate = `${year}-${monthNumber}-01`;

        // Next month
        const nextMonth = new Date(
            Number(year),
            Number(monthNumber),
            1
        );
        const endDate =
            `${nextMonth.getFullYear()}-${String(
                nextMonth.getMonth() + 1
            ).padStart(2, "0")}-01`;

        query.date = {
            $gte: startDate,
            $lt: endDate
        }

    }

    const DriverData = await tripmodel.aggregate([
        {
            $match: query
        },
        {
            $group: {
                "_id": {
                    driverName: "$driverName",
                    route: "$route"
                },
                "TotalSalary": {
                    "$sum": "$payroll.TotalSalary"
                },
                "TripSalary": {
                    "$sum": "$payroll.tripSalary"
                },
                "Late": {
                    $sum: {
                        $cond: [
                            { $eq: ["$payroll.tripStatus", "Late"] },
                            1,
                            0
                        ]
                    }
                },
                "OnTime": {
                    "$sum": {
                        "$cond": [
                            { $eq: ["$payroll.tripStatus", "Early"] },
                            1,
                            0
                        ]
                    }
                },
                "Rps": {
                    "$sum": 1
                },
                "TripAmount": {
                    $first: "$payroll.tripSalary"
                },
                "IncentiveAmount": {
                    $first: "$payroll.TripIncentiveAmount"
                },
                "TotalIncentiveRecived": {
                    "$sum": "$payroll.incentive"
                },
                "TotalLateDeduction": {
                    $sum: "$payroll.penalty"
                },
                "Refund": {
                    $sum: {
                        $convert: {
                            input: "$refundedamount",
                            to: "double",
                            onError: 0,
                            onNull: 0
                        }
                    }
                },
                "DieselUsed": {
                    $sum: {
                        $convert: {
                            input: "$DieselUsed",
                            to: "double",
                            onError: 0,
                            onNull: 0
                        }
                    }
                },


            }
        },
        {
            $sort: {
                "_id.driverName": 1
            }
        }

    ])

    const allDriver = DriverData.map((item, index) => {
        return {
            ...item,
            driverName: item._id.driverName,
            route: item._id.route,
            srno: index + 1
        }
    })

    try {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Monthly Report");

        // Add columns
        worksheet.columns = [
            { header: "Sr.No", key: "srno", width: 10 },
            { header: "Driver Name", key: "driverName", width: 30 },
            { header: "Route", key: "route", width: 30 },
            { header: "RPS", key: "Rps", width: 10 },
            { header: "Trip Amount", key: "TripAmount", width: 10 },
            { header: "Trip Salary", key: "TripSalary", width: 10 },
            { header: "On Time", key: "OnTime", width: 10 },
            { header: "Incentive Amount", key: "IncentiveAmount", width: 10 },
            { header: "Total Incentive Recived", key: "TotalIncentiveRecived", width: 10 },
            { header: "Late", key: "Late", width: 10 },
            { header: "Total Late Deduction", key: "TotalLateDeduction", width: 10 },
            { header: "Refund", key: "Refund", width: 10 },
            { header: "Total Salary", key: "TotalSalary", width: 20 },
            { header: "Diesel", key: "DieselUsed", width: 10 },

        ];
        // Add data
        allDriver.forEach((data) => {
            worksheet.addRow(data);
        });
        // Write Excel file
        await workbook.xlsx.writeFile("Monthlyreport.xlsx");
        res.download("Monthlyreport.xlsx", "Monthlyreport.xlsx");
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to generate Excel file",
        });
    }


})


module.exports = { GetDriverData, GetAllDriver, GetDriverReports };