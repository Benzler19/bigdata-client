import React from "react";
import * as XLSX from "xlsx-js-style";
import { Button } from "primereact";

class ExportExcelPersonal extends React.Component {
  exportExcelPersonal = async () => {
    this.setState({ loading: true }, async () => {
      const data = [
        ["school_name", "id_card", "title_name", "first_name", "last_name", "first_name_eng", "last_name_eng", "nationality", "ethnicity",
        "religion", "birthday", "province", "district ", "sup_district","post", "address_description", "phone_number", 
        "email", "position_first","position_second", "regilia", "education", "academic_standing", "major","minor", 
        "ingredient", "start_day", "start_date_here", "contract_date","staff_contract", "staff_status", "bank", "bank_account", 
        "bank_name"],
      ];
   
      // Create a new workbook
      var wscols = [
        {wch:15}, {wch:12}, {wch:11}, {wch:20}, {wch:20}, {wch:20}, {wch:20}, {wch:19}, {wch:16}, 
        {wch:19}, {wch:19}, {wch:19}, {wch:15}, {wch:15}, {wch:15}, {wch:20}, {wch:15}, {wch:15}, 
        {wch:15}, {wch:15}, {wch:15}, {wch:15}, {wch:20}, {wch:15}, {wch:15}, {wch:15}, {wch:15}, 
        {wch:15}, {wch:15}, {wch:15}, {wch:20}, {wch:20}, {wch:20}, {wch:20},
        ];
      const ws = XLSX.utils.aoa_to_sheet(data);
      
      const wb = XLSX.utils.book_new();
      ws['!cols'] = wscols;
      const borderStyle = {
        top: { style: "thin" },
        bottom: { style: "thin" },
        left: { style: "thin" },
        right: { style: "thin" },
      };

      // Apply Borders to Each Cell
      const range = XLSX.utils.decode_range(ws["!ref"]);
      for (let R = range.s.r; R <= range.e.r; ++R) {
        for (let C = range.s.c; C <= range.e.c; ++C) {
          const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
          if (!ws[cellAddress]) continue;
          ws[cellAddress].s = { border: borderStyle };
        }
      }

      XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

      // Save the workbook to an Excel file
      XLSX.writeFile(wb, "หัวตารางนำเข้าบุคลากร.xlsx");
      this.setState({ loading: false });
    });
  };

  render() {
    return (
      <>
        <Button
          style={{ display: "flex", marginLeft: "1rem" }}
          className={""}
          label="ดาวน์โหลดหัวตาราง"
          severity="success"
          rounded
          size="small"
          icon="pi pi-file-excel"
          onClick={() => {
            this.exportExcelPersonal();
          }}
        />
      </>
    );
  }
}

export default ExportExcelPersonal;
