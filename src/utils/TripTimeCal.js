
const checkingDate = (t1, t2) => {

    if (!t1 || !t2) return false;

    const date1 = new Date(t1);
    const date2 = new Date(t2);

    if (isNaN(date1.getTime()) || isNaN(date2.getTime())) {
        return false;
    }

    if (date1 > date2) return false;

    return true
}


// Step 1 
const calculatingTimeTaken = (d1, d2) => {

    if (!d1 || !d2) return null;
    const date1 = new Date(d1);
    const date2 = new Date(d2);
    const difference = date2 - date1;
    const hours = Math.floor(difference / (1000 * 60 * 60));
    const Minutes = (difference % (60 * 60 * 1000)) / 60;
    return {
        hours,
        Minutes: Minutes / 1000
    }

}

// step 2

const CheckStatus = (d1, d2) => {

    if (!d1 || !d2) return;

    const { hours, Minutes } = d1;
    const { hours: hours2, Minutes: Minutes2 } = d2;

    const First = Number(hours) * 60 + Number(Minutes);
    const Second = Number(hours2) * 60 + Number(Minutes2);

    const diff = Second - First;

    let status = "";

    if (diff === 0) {
        status = "OnTime"
    } else if (diff > 0) {
        status = "Early"
    } else {
        status = "Late"
    }

    return status

}

// step 3
const calculatingTimeDifference = (d1, d2, status) => {
    if (!d1 || !d2) return;
    const { hours, Minutes } = d1;
    const { hours: hours2, Minutes: Minutes2 } = d2;

    const First = Number(hours) * 60 + Number(Minutes);
    const Second = Number(hours2) * 60 + Number(Minutes2);

    const diff = status == "Early" ? (Second - First) : (First - Second);



    const hour = Math.floor(diff / 60)
    const minutes = (diff % 60);

    return {
        hour,
        minutes
    }
}

// step 4  // this function will return total time taken , status , time differnce 

const Timefn = (T1, T2, Hour, Minute) => {

    const TimeTaken = calculatingTimeTaken(T1, T2);
    const obj = { hours: Hour, Minutes: Minute }
    const Status = CheckStatus(TimeTaken, obj);
    const TimeDifference = calculatingTimeDifference(TimeTaken, obj, Status);


    return {
        TimeTaken, Status, TimeDifference
    }


}



function addTimeToTime(currentHour, currentMinute, hoursToAdd, minutesToAdd) {

    let totalMinutes = (Number(currentHour) * 60) + Number(currentMinute) + (hoursToAdd * 60) + minutesToAdd;

    let totalHours = Math.floor(totalMinutes / 60);
    let remainingMinutes = totalMinutes % 60;

    let formattedHour = String(totalHours).padStart(2, '0');
    let formattedMinute = String(remainingMinutes).padStart(2, '0');

    return { formattedHour, formattedMinute }
}



module.exports = { checkingDate, calculatingTimeTaken, CheckStatus, calculatingTimeDifference, Timefn, addTimeToTime }