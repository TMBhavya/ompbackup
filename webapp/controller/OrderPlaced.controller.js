sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/core/UIComponent"
], function(Controller, UIComponent) {
  "use strict";

  return Controller.extend("omp.ompui.controller.OrderPlaced", {

    onNavHome: function () {
      UIComponent.getRouterFor(this).navTo("CustDash");
    }

  });
});
