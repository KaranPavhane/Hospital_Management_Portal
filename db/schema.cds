namespace hospital.management;

entity Patients {
    key PatientID   : UUID;
        firstName   : String(100);
        lastName    : String(100);
        dateOfBirth : Date;
        gender      : String(10);
        phone       : String(15);
        email       : String(100);
        address     : String(255);
        bloodGroup  : String(5);
}

entity Doctors {
    key DoctorID       : UUID;
        firstName      : String(100);
        lastName       : String(100);
        specialization : String(100);
        phone          : String(15);
        email          : String(100);
        experience     : Integer;
}

entity Departments {
    key DepartmentID : UUID;
        name         : String(100);
        location     : String(100);
}

entity Appointments {
    key AppointmentID   : UUID;

        patientID       : UUID;
        doctorID        : UUID;

        patient         : Association to Patients
                              on patient.PatientID = patientID;

        doctor          : Association to Doctors
                              on doctor.DoctorID = doctorID;

        appointmentDate : DateTime;
        status          : String(20); // Booked, Completed, Cancelled
        remarks         : String(255);
}

entity MedicalRecords {
    key MedicalRecordID : UUID;

        patientID       : UUID;
        doctorID        : UUID;

        patient         : Association to Patients
                              on patient.PatientID = patientID;

        doctor          : Association to Doctors
                              on doctor.DoctorID = doctorID;

        diagnosis       : String(255);
        treatment       : String(255);
        prescription    : String(255);
        visitDate       : DateTime;
}

entity Billing {
    key BillingID     : UUID;

        patientID     : UUID;
        appointmentID : UUID;

        patient       : Association to Patients
                            on patient.PatientID = patientID;

        appointment   : Association to Appointments
                            on appointment.AppointmentID = appointmentID;

        totalAmount   : Decimal(10, 2);
        paymentStatus : String(20);
        paymentMethod : String(50);
}

entity Rooms {
    key RoomID     : UUID;
        roomNumber : String(10);
        type       : String(50); // ICU, General, Private
        status     : String(20); // Available, Occupied
}

entity Admissions {
    key AdmissionID   : UUID;

        patientID     : UUID;
        roomID        : UUID;

        patient       : Association to Patients
                            on patient.PatientID = patientID;

        room          : Association to Rooms
                            on room.RoomID = roomID;

        admitDate     : DateTime;
        dischargeDate : DateTime;
        status        : String(20);
}
