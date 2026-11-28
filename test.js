const {
    date,
    rps,
    driverName,
    vehicleNumber,
    route,
    dispatchTime,
    inTime,
    givenHour,
    givenMinutes,
    touchingPoint,
    unloadTime,
    loadTime,
    loadhour,
    loadminute,
    refundedamount,
} = req.body;


if (!date || !rps || !driverName || !vehicleNumber || !route || !dispatchTime || !givenHour || !givenMinutes)
    return res.status(400).json({ message: "All fields are mandatory" })



if (touchingPoint && unloadTime && loadTime) {

    const { Status: TouchingPointStatus, TimeDifference: TouchingPointTimeDifference } =
        Timefn(unloadTime, loadTime, loadhour, loadminute);

    if (TouchingPointStatus === "Late") {
        const { formattedHour, formattedMinute } = addTimeToTime(
            givenHour,
            givenMinutes,
            TouchingPointTimeDifference.hour,  //hoursToAdd
            TouchingPointTimeDifference.minutes  //minutesToAdd
        )

        req.body.givenHour = formattedHour;
        req.body.givenMinutes = formattedMinute;


    }

}

const BulkObj = { ...req.body }

const Time_StatusData = Timefn(dispatchTime, inTime, givenHour, givenMinutes);
const RouteData = await routemodel.findOne({ route }, { incentive: true, salary: true, latecharge: true, diesel: true })
const payroll = CreatingPayload(RouteData, Time_StatusData, refundedamount);

BulkObj.DieselUsed = RouteData.diesel
BulkObj.payroll = payroll


if (touchingPoint) {

    const verifyTouchingDates = checkingDate(unloadTime, loadTime);

    if (!verifyTouchingDates) return res.status(400).json({ message: "invalid Touching points unloadTime or loadTime dates" })

    const { TimeTaken: TouchingPointTimeTaken, Status: TouchingPointStatus, TimeDifference: TouchingPointTimeDifference } = Timefn(unloadTime, loadTime, loadhour, loadminute)

    BulkObj.loadedTimeTaken = `${TouchingPointTimeTaken.hours}h :${TouchingPointTimeTaken.Minutes}m`;
    BulkObj.loadStatus = TouchingPointStatus;
    BulkObj.loadedTimeDifference = `${TouchingPointTimeDifference.hour}h :${TouchingPointTimeDifference.minutes}m`;

}

const addingTrip = new tripmodel(BulkObj);
await addingTrip.save();
