using { hospital.management as db} from '../db/schema';

service MyService {

    entity Patients as projection on db.Patients;
    entity Doctors as projection on db.Doctors;
    entity Departments as projection on db.Departments;
    entity Appointments as projection on db.Appointments;
    entity MedicalRecords as projection on db.MedicalRecords;
    entity Billing as projection on db.Billing;
    entity Rooms as projection on db.Rooms;
    entity Admissions as projection on db.Admissions;

}
