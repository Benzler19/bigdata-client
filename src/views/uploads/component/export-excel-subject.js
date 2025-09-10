import React from "react";
import * as XLSX from "xlsx-js-style";
import { Button } from "primereact";

class ExportExcelSubject extends React.Component {
  exportExcelSubject = async () => {
    this.setState({ loading: true }, async () => {
      const data = [
        ["subject_code", "subject_type", "learning_sub_group", "year_class", "hour", "description"],
      ];
   
      // Create a new workbook
      var wscols = [
        {wch:20}, {wch:20}, {wch:20}, {wch:20}, {wch:15}, {wch:20},];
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
      XLSX.writeFile(wb, "หัวตารางนำเข้าวิชา.xlsx");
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
            this.exportExcelSubject();
          }}
        />
      </>
    );
  }
}

export default ExportExcelSubject;
