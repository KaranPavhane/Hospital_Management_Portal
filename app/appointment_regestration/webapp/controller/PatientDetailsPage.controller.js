sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/ui/model/json/JSONModel"
], function (Controller, Fragment, JSONModel) {
    "use strict";

    return Controller.extend("appointmentregestration.controller.PatientDetailsPage", {

        onInit: function () {

            const oRoomObj = new JSONModel({
                rooms: []
            });
            this.getView().setModel(oRoomObj, "oRoomModel");

            this.oRouter = this.getOwnerComponent().getRouter();


            this.oRouter.getRoute("PatientDetailsPage")
                .attachPatternMatched(this._onObjectMatched, this);
        },

        _onObjectMatched: function () {
            console.log("PatientDetailsPage loaded");

            // 👉 Get global model
            const oModel = this.getOwnerComponent().getModel("selectedPatientModel");

            const oData = oModel.getProperty("/oSelectPatientDetails");

            console.log("Received Data :: ", oData);

            // ✅ THIS LINE WAS MISSING
            this.getView().setModel(oModel, "selectedModel");
        },
        onNavBack: function () {
            const oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("RouteView1"); // your first page
        },

        _openRoomFragment: async function () {

            await this._fetchRoomDetails();

            if (!this._oDialog) {
                this._oDialog = await sap.ui.core.Fragment.load({
                    id: this.getView().getId(),
                    name: "appointmentregestration.fragment.RoomsDialogBox",
                    controller: this
                });

                this.getView().addDependent(this._oDialog);
            }

            this._oDialog.open();
        },

        _fetchRoomDetails: function () {
            var oModel = this.getView().getModel();

            var oListBinding = oModel.bindList("/Rooms");

            const PatientModel = this.getView().getModel("oRoomModel");

            oListBinding.requestContexts().then(function (aContexts) {
                var aData = aContexts.map(function (oContext) {
                    return oContext.getObject();
                });

                console.log("Rooms Data:", aData);
                PatientModel.setProperty("/rooms", aData);

            });
        },




        formatRoomStatus: function (sStatus) {
            switch (sStatus) {
                case "Available":
                    return "Success";      // 🟢 Green
                case "Occupied":
                    return "Error";        // 🔴 Red
                case "Cleaning":
                    return "Warning";      // 🟡 Yellow
                default:
                    return "None";
            }
        },

        onConfirmRoomDialog: function () {

            var oGridList = sap.ui.core.Fragment.byId(
                this.getView().getId(),
                "gridList"
            );

            var oSelectedItem = oGridList.getSelectedItem();

            if (!oSelectedItem) {
                sap.m.MessageToast.show("Please select a room");
                return;
            }

            var oRoom = oSelectedItem
                .getBindingContext("oRoomModel")
                .getObject();

            // ✅ CHECK STATUS
            if (oRoom.status !== "Available") {
                sap.m.MessageToast.show("Room is already occupied ❌");
                return;
            }

            var oPatient = this.getView()
                .getModel("selectedModel")
                .getProperty("/oSelectPatientDetails");

            var oPayload = {
                patientID: oPatient.patientID,
                roomID: oRoom.RoomID,
                admitDate: new Date().toISOString(),
                status: "Admitted"
            };

            var oModel = this.getView().getModel();

            var that = this;

            oModel.bindList("/Admissions")
                .create(oPayload)
                .created()
                .then(function () {

                    sap.m.MessageToast.show("Admission created ✅");

                    // ✅ Update Room Status AFTER success
                    that._updateRoomStatus(oRoom.RoomID);

                    that._oDialog.close();
                })
                .catch(function (oError) {
                    console.error(oError);
                    sap.m.MessageToast.show("Error creating admission ❌");
                });
        },

        onCloseRoomDialog: function () {
            this._oDialog.close();
        },

        _updateRoomStatus: function (sRoomID) {

            var oModel = this.getView().getModel();
            var sGroupId = "roomGroup";

            var oListBinding = oModel.bindList("/Rooms", null, null, null, {
                $$updateGroupId: sGroupId
            });

            oListBinding.requestContexts().then(function (aContexts) {

                var oRoomContext = aContexts.find(function (oCtx) {
                    return oCtx.getProperty("RoomID") === sRoomID;
                });

                if (oRoomContext) {

                    // ✅ THIS works in V4
                    oRoomContext.setProperty("status", "Occupied");

                    oModel.submitBatch(sGroupId).then(function () {
                        sap.m.MessageToast.show("Room marked as Occupied 🛏️");
                    });

                } else {
                    sap.m.MessageToast.show("Room not found ❌");
                }

            }).catch(function (err) {
                console.error("Room update failed:", err);
            });
        },

        formatStatus: function (sStatus) {
            switch (sStatus) {
                case "Admitted":
                    return "Success";
                case "Pending":
                    return "Warning";
                case "Discharged":
                    return "Information";
                default:
                    return "None";
            }
        }



    });
});