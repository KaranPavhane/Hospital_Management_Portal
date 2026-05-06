
sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    'sap/ui/model/Filter',
    'sap/ui/model/FilterOperator'
], (Controller, Fragment, JSONModel, MessageBox, Filter, FilterOperator) => {
    "use strict";

    return Controller.extend("appointmentregestration.controller.View1", {
        onInit() {
            const patientDetailsObj = new JSONModel({
                PatientsDetails: [],
                DoctorDetails: [],
                TodayAppointments: [],
                AdmitedPatientData: [],
                TodayAppointmentsCount: 0,
                AdmitedPatientCount:0
            });

            const PatientsFormDetailsObj = new JSONModel({

                PatientsFormDetails: {
                    firstName: "",
                    dateOfBirth: "",
                    phone: "",
                    address: "",
                    lastName: "",
                    gender: "",
                    email: "",
                    bloodGroup: ""
                },

                // PatientsFormDetails:[]
            });



            this.getView().setModel(patientDetailsObj, "DetailsModel");
            this.getView().setModel(PatientsFormDetailsObj, "PatientsFormDetailsModel");


            const selectedPatientObj = new JSONModel({
                oSelectPatientDetails: {}
            });

            this.getOwnerComponent().setModel(selectedPatientObj, "selectedPatientModel")



        },

        onAfterRendering: async function () {
            await this._onFetchDoctorDetails();
            await this.fetchOldPatientDetails();
        },

        onSelectChange: function () {
            const selectedKey = this.byId("oldNewSelectionsPatientID").getSelectedKey();
            const oInput = this.byId("firstNameId");

            console.log("Selected Key : ", selectedKey);

            if (selectedKey === "old") {
                oInput.setShowValueHelp(true);
            } else if (selectedKey === "new") {
                oInput.setShowValueHelp(false);
            }

            this.getView().getModel("PatientsFormDetailsModel").setProperty("/PatientsFormDetails", []);

        },
        fetchOldPatientDetails: function () {
            var oModel = this.getView().getModel();

            var oListBinding = oModel.bindList("/Patients");

            const PatientModel = this.getView().getModel("DetailsModel");

            oListBinding.requestContexts().then(function (aContexts) {
                var aData = aContexts.map(function (oContext) {
                    return oContext.getObject();
                });

                console.log("Patients Data:", aData);
                PatientModel.setProperty("/PatientsDetails", aData);

            });
        },

        _onFetchDoctorDetails: function () {

            const oModel = this.getView().getModel();

            let oListBinding = oModel.bindList("/Doctors");

            const PatientModel = this.getView().getModel("DetailsModel");

            oListBinding.requestContexts().then(function (aContexts) {
                let aData = aContexts.map(function (oContext) {
                    return oContext.getObject();
                });

                console.log("Doctor Data:", aData);
                PatientModel.setProperty("/DoctorDetails", aData);

            });
        },

        _onFetchAdmitedPatientDeatils: function () {

            const oModel = this.getView().getModel();

            let oListBinding = oModel.bindList(
                "/Admissions",
                null,
                null,
                [
                    new sap.ui.model.Filter("status", "EQ", "Admitted")
                ]
            );

            const oDetailsModel = this.getView().getModel("DetailsModel");

            oListBinding.requestContexts().then(function (aContexts) {

                let aAdmissions = aContexts.map(oContext => oContext.getObject());

                let aPatients = oDetailsModel.getProperty("/PatientsDetails") || [];
                let aDoctors = oDetailsModel.getProperty("/DoctorDetails") || [];

                // ✅ Merge data
                let aFinalData = aAdmissions.map(function (adm) {

                    let oPatient = aPatients.find(p => p.PatientID === adm.patientID);

                    let oDoctor = aDoctors.find(d => d.doctorID === adm.doctorID);

                    return {
                        ...adm,

                        // attach full objects
                        patient: oPatient || {},
                        doctor: oDoctor || {},

                        // optional: computed fields (VERY USEFUL)
                        patientName: oPatient
                            ? oPatient.firstName + " " + oPatient.lastName
                            : "N/A",

                        doctorName: oDoctor
                            ? oDoctor.firstName + " " + oDoctor.lastName
                            : "N/A"
                    };
                });

                console.log("Final Merged Data:", aFinalData);

                oDetailsModel.setProperty("/AdmitedPatientData", aFinalData);
                  oDetailsModel.setProperty("/AdmitedPatientCount", aFinalData.length);
            });
        },

        onPatientFirstNameValueHelpRequest: async function (oEvent) {


            var sInputValue = oEvent.getSource().getValue(),
                oView = this.getView();

            if (!this._pValueHelpDialog) {
                this._pValueHelpDialog = sap.ui.core.Fragment.load({
                    id: oView.getId(),
                    name: this.getOwnerComponent().getManifestEntry("sap.app").id
                        + ".fragment.PatientsValueHelpDialogBox",
                    controller: this
                }).then(function (oDialog) {
                    oView.addDependent(oDialog);
                    oDialog.setModel(
                        oView.getModel("DetailsModel"),
                        "DetailsModel"
                    );

                    return oDialog;
                });
            }

            this._pValueHelpDialog.then(function (oDialog) {
                var oBinding = oDialog.getBinding("items");

                if (oBinding) {
                    oBinding.filter([
                        new sap.ui.model.Filter(
                            "firstName", // ✅ FIXED
                            sap.ui.model.FilterOperator.Contains,
                            sInputValue
                        )
                    ]);
                }

                oDialog.open(sInputValue);
            });
        },

        onValueHelpConfirm: function (oEvent) {
            var oSelectedItem = oEvent.getParameter("selectedItem");

            if (!oSelectedItem) {
                return;
            }

            var oContext = oSelectedItem.getBindingContext("DetailsModel");
            var oObject = oContext.getObject();

            console.log("oObject Patient Details : ", oObject);
            //    this.byId("firstNameId").setValue(oObject.firstName);
            this.getView().getModel("PatientsFormDetailsModel").setProperty("/PatientsFormDetails", oObject);

            //  this.getView().getModel().setProperty("/firstName", oObject.firstName);
        },

        onValueHelpSearch: function (oEvent) {
            var sValue = oEvent.getParameter("value"); // typed value
            var oFilter = [];

            if (sValue) {
                oFilter = [
                    new sap.ui.model.Filter({
                        filters: [
                            new sap.ui.model.Filter("firstName", sap.ui.model.FilterOperator.Contains, sValue),
                            new sap.ui.model.Filter("lastName", sap.ui.model.FilterOperator.Contains, sValue),
                            new sap.ui.model.Filter("email", sap.ui.model.FilterOperator.Contains, sValue)
                        ],
                        and: false // OR condition
                    })
                ];
            }

            var oBinding = oEvent.getSource().getBinding("items");
            oBinding.filter(oFilter);
        },

        onValueHelpClose: function (oEvent) {
            var oSelectedItem = oEvent.getParameter("selectedItem");
            oEvent.getSource().getBinding("items").filter([]);

            if (!oSelectedItem) {
                return;
            }

            this.byId("productInput").setValue(oSelectedItem.getTitle());
        },

        onSubmit: function () {
            const oPatientModel = this.getView().getModel("PatientsFormDetailsModel");
            const oPatientDetails = oPatientModel.getProperty("/PatientsFormDetails");
            console.log("Patient Details : ", oPatientDetails);

            const selectedKey = this.byId("oldNewSelectionsPatientID").getSelectedKey();

            console.log("Selected Key : ", selectedKey);

            const Doctor = this.byId("doctorId").getSelectedKey();
            console.log("Select Doctor :: ", Doctor);

            let sPatientID = oPatientDetails.PatientID;

            const oModel = this.getView().getModel();


            if (selectedKey === "new") {

                const firstName = this.byId("firstNameId").getValue();
                const lastName = this.byId("lastNameId").getValue();
                const oDate = this.byId("dateOfBirthId").getDateValue();
                let dateOfBirth = "";

                if (oDate) {
                    dateOfBirth = oDate.toISOString().split("T")[0];
                }
                const phone = this.byId("phoneId").getValue();
                const address = this.byId("addressId").getValue();
                const gender = this.byId("genderId").getSelectedKey();
                const email = this.byId("emailId").getValue();
                const bloodGroup = this.byId("bloodGroupId").getValue();

                if (!firstName) {
                    MessageBox.error("Enter Your First Name");
                }

                if (!lastName) {
                    MessageBox.error("Enter Your Last Name");
                }

                if (!dateOfBirth) {
                    MessageBox.error("Enter Your Date Of Birth");
                }

                if (!phone) {
                    MessageBox.error("Enter Your Phone Number");
                }

                if (!address) {
                    MessageBox.error("Enter Your Address");
                }

                if (!gender) {
                    MessageBox.error("Select Your Gender");
                }

                if (!Doctor) {
                    MessageBox.error("Select Doctor");
                }

                //  return "";
                const PatientsFormDetails = {
                    firstName: firstName,
                    dateOfBirth: dateOfBirth,
                    phone: phone,
                    address: address,
                    lastName: lastName,
                    gender: gender,
                    email: email,
                    bloodGroup: bloodGroup
                }

                console.log("Payload:", PatientsFormDetails);

                const oListBinding = oModel.bindList("/Patients");

                const oContext = oListBinding.create(PatientsFormDetails);

                oContext.created()
                    .then(() => {
                        const oCreatedData = oContext.getObject();

                        console.log("Created Data:", oCreatedData);

                        const sID = oCreatedData.PatientID;
                        sPatientID = sID;
                        console.log("Created Patient ID:", sID);

                        
                        sap.m.MessageToast.show("Patient created successfully ✅");
                        oPatientModel.setProperty("/PatientsFormDetails", []);
                    })
                    .catch((oError) => {
                        console.error("Error:", oError);
                        sap.m.MessageToast.show("Error creating patient ❌");
                    });
            }

            const aDoctorList = this.getView().getModel("DetailsModel").getProperty("/DoctorDetails");
            console.log("Doctor List :: ", aDoctorList);

            const selectedDoctor = aDoctorList.find(function (oDoctor) {
                return oDoctor.email === Doctor; // match key
            });

            console.log("Selected Doctor :: ", selectedDoctor);
            const selectedDoctorID = selectedDoctor.DoctorID;


            console.log("Selected Patient ID : ", sPatientID);
            console.log("Selected Doctor ID : ", selectedDoctorID);

            const appointmentObj = {
                doctorID: selectedDoctorID,
                patientID: sPatientID,
                appointmentDate: new Date(),
                status: "Booked",
                remarks: ""

            }

            console.log("appointmentObj ::=>", appointmentObj);

            const oListBinding = oModel.bindList("/Appointments");

            // Create and get context
            const oAppointmentContext = oListBinding.create(appointmentObj);

            oAppointmentContext.created()
                .then(() => {
                    // const oCreatedData = oAppointmentContext.getObject();

                    // console.log("Created Data:", oCreatedData);

                    // const sID = oCreatedData.PatientID;
                    // sPatientID=sID;
                    // console.log("Created Patient ID:", sID);

                    sap.m.MessageToast.show("Appointment created successfully ✅");
                    this.getView().getModel("PatientsFormDetailsModel").setProperty("/PatientsFormDetails", []);


                })
                .catch((oError) => {
                    console.error("Error:", oError);
                    sap.m.MessageToast.show("Error creating Appointment ❌");
                });

        },

        onChangeIconTabFilter: function () {
            const sSelectedIconTabBar = this.byId("idIconTabBarMulti").getSelectedKey();
            console.log("Selected Icontab Bar :: ", sSelectedIconTabBar);

            if (sSelectedIconTabBar === "list") {
                this._getAdmitedPatientsList();
            }
            else if (sSelectedIconTabBar === "admited") {
                this._onFetchAdmitedPatientDeatils();
            }
        },
        _getAdmitedPatientsList: async function () {

            await this.fetchOldPatientDetails();
            const oModel = this.getView().getModel();
            const PatientModel = this.getView().getModel("DetailsModel");

            let oListBinding = oModel.bindList("/Appointments");

            const aPatientDetails = PatientModel.getProperty("/PatientsDetails");
            const aDoctorDetails = PatientModel.getProperty("/DoctorDetails");
            console.log("Patient Details :: ", aPatientDetails);
            let oStart = new Date();
            oStart.setHours(0, 0, 0, 0);

            let oEnd = new Date();
            oEnd.setHours(23, 59, 59, 999);

            let sStart = oStart.toISOString();
            let sEnd = oEnd.toISOString();

            let oFilter = new sap.ui.model.Filter({
                filters: [
                    new sap.ui.model.Filter("appointmentDate", sap.ui.model.FilterOperator.GE, sStart),
                    new sap.ui.model.Filter("appointmentDate", sap.ui.model.FilterOperator.LE, sEnd),
                    new sap.ui.model.Filter("status", sap.ui.model.FilterOperator.EQ, "Booked")
                ],
                and: true
            });

            oListBinding.filter(oFilter);

            oListBinding.requestContexts().then(function (aContexts) {
                let aData = aContexts.map(oContext => oContext.getObject());


                // console.log("TodayAppointments Data:", aData);

                //                const aPatientDetails = PatientModel.getProperty("/PatientsDetails") || [];
                // const aDoctorDetails = PatientModel.getProperty("/DoctorDetails") || [];

                console.log("aPatientDetails :: ", aPatientDetails);

                // 👉 Create Patient Map (safe keys)
                let oPatientMap = {};
                aPatientDetails.forEach(function (oPatient) {
                    let key = (oPatient.PatientID || oPatient.patientID || "")
                        .toString()
                        .trim()
                        .toLowerCase();

                    if (key) {
                        oPatientMap[key] = oPatient;
                    }
                });

                // 👉 Create Doctor Map (safe keys)
                let oDoctorMap = {};
                aDoctorDetails.forEach(function (oDoctor) {
                    let key = (oDoctor.DoctorID || oDoctor.doctorID || "")
                        .toString()
                        .trim()
                        .toLowerCase();

                    if (key) {
                        oDoctorMap[key] = oDoctor;
                    }
                });

                // 👉 Merge all data
                let aMergedData = aData.map(function (oAppointment) {

                    let patientKey = (oAppointment.patientID || "")
                        .toString()
                        .trim()
                        .toLowerCase();

                    let doctorKey = (oAppointment.doctorID || "")
                        .toString()
                        .trim()
                        .toLowerCase();

                    let oPatient = oPatientMap[patientKey];
                    console.log("oPatient ::=> ",oPatient);
                    let oDoctor = oDoctorMap[doctorKey];

                    // 🔍 Debug (optional)
                    if (!oPatient) {
                        console.warn("❌ Patient not found for:", oAppointment.patientID);
                    }
                    if (!oDoctor) {
                        console.warn("❌ Doctor not found for:", oAppointment.doctorID);
                    }

                    return {
                        ...oAppointment,

                        // 👤 Patient Info
                        patientName: oPatient
                            ? `${oPatient.firstName} ${oPatient.lastName}`
                            : "Patient Not Found",

                        email: oPatient?.email || "-",
                        phone: oPatient?.phone || "-",
                        address: oPatient?.address || "-",
                        dateOfBirth: oPatient?.dateOfBirth || "-",
                        gender: oPatient?.gender || "-",
                        bloodGroup: oPatient?.bloodGroup || "-",

                        // 🩺 Doctor Info
                        doctorName: oDoctor
                            ? `${oDoctor.firstName} ${oDoctor.lastName}`
                            : "Doctor Not Found",

                        doctorSpecialization: oDoctor?.specialization || "-",
                        dotorExperience: oDoctor?.experience || "-",
                    };
                });

                console.log("✅ Merged Data (Patient + Doctor):", aMergedData);

                PatientModel.setProperty("/TodayAppointments", aMergedData);
                PatientModel.setProperty("/TodayAppointmentsCount", aMergedData.length);

                //  PatientModel.setProperty("/TodayAppointments", aData);
            });

            oModel.refresh();
        },
        formatStatusState: function (sStatus) {
            switch (sStatus) {
                case "Booked":
                    return "Success";
                case "Cancelled":
                    return "Error";
                case "Pending":
                    return "Warning";
                default:
                    return "None";
            }
        },

        formatStatusIcon: function (sStatus) {
            switch (sStatus) {
                case "Booked":
                    return "sap-icon://employee-approvals";
                case "Cancelled":
                    return "sap-icon://decline";
                case "Pending":
                    return "sap-icon://pending";
                default:
                    return "sap-icon://question-mark";
            }
        },

        onRouteNextPage: function () {
            console.log("onRouteNextPage");
            this.getOwnerComponent().getRouter().navTo("PatientDetailsPage");
        },

        _onSelectList: function (oEvent) {
            const oItem = oEvent.getParameter("listItem");
            const oContext = oItem.getBindingContext("DetailsModel");
            const oData = oContext.getObject();

            console.log("Selected Full Data:", oData);

            // const selectedPatientObj=new JSONModel({
            //     oSelectPatientDetails:oData
            // });

            const oModel = this.getOwnerComponent().getModel("selectedPatientModel");
            oModel.setProperty("/oSelectPatientDetails", oData)

            this.getOwnerComponent().getRouter().navTo("PatientDetailsPage");
        }
    });
});