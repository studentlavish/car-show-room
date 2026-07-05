import React from "react";
import VehicleTable from "./VehicleRecords";

const EntryHistory = () => (
  <div data-testid="entry-history-page">
    <VehicleTable statusFilter="inside" title="Entry History" />
  </div>
);
export default EntryHistory;
