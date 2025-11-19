sap.ui.define([
    "sap/ui/core/UIComponent",
    "omp/ompui/model/models"
], function (UIComponent, models) {
    "use strict";

    return UIComponent.extend("omp.ompui.Component", {
        metadata: { manifest: "json" },

        init: function () {
            // call the base component's init function
            UIComponent.prototype.init.apply(this, arguments);

            // set device model
            this.setModel(models.createDeviceModel(), "device");

            // initialize routing
            this.getRouter().initialize();
        }
    });
});
