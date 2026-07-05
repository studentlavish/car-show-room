import React from "react";
import VehicleTable from "./VehicleRecords";

const ExitHistory = () => (
  <div data-testid="exit-history-page">
    <VehicleTable statusFilter="exited" title="Exit History" />
  </div>
);
export default ExitHistory;
