const { Router } = require("express");
const { GetDriverData, GetAllDriver, GetDriverReports } = require("./dash.controller")


const dashBoardRouter = Router();

dashBoardRouter.get("/", GetDriverData);
dashBoardRouter.get("/driver", GetAllDriver);
dashBoardRouter.get("/export", GetDriverReports);


module.exports = dashBoardRouter