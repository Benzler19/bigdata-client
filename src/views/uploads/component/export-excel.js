import React from "react";
import * as XLSX from "xlsx-js-style";
import { Button } from "primereact";

class ExportExcel extends React.Component {
  exportExcel = async () => {
    this.setState({ loading: true }, async () => {
      const data = [
        ["no", "province", "district", "apt", "org_code", "school", "school_ID", "student_code", "gender",
        "title_name", "first_name", "last_name", "birthday", "nationality","ethnicity", "religion", "id_card", 
        "start_date", "year_class","class_room", "program", "subject_type", "height", "weight","student_status", 
        "music", "sport", "art", "communicate","etc", "vision_defectiveness", "heard_defectiveness", "intelligence_defectiveness", 
        "physical_defectiveness","learn_defectiveness","communicate_defectiveness", "behavior_defectiveness", 
        "autism_defectivenesss", "duplicate_defectiveness", "title","first_name1", "last_name1", "religion1", 
        "job1", "income1","tel", "title2", "first_name2","last_name2","religion2", "job2", "income2", "tel2", 
        "parent_related","title3", "first_name3", "last_name3", "religion3", "job3", "income3","parent_type", 
        "tel3", "entitled_tuition_fee", "treatment_entitled_fee", "house_no","village_no", "road", "sub_district_name",
        "district_name", "province_name", "post", "house_no1", "village_no1", "road1","sub_district_name1", "district_name1", "province_name1", "post1"],
      ];
   
      // Create a new workbook
      var wscols = [
        {wch:12}, {wch:11}, {wch:11}, {wch:28}, {wch:17}, {wch:23}, {wch:16}, {wch:19}, {wch:16}, 
        {wch:19}, {wch:19}, {wch:19}, {wch:15}, {wch:15}, {wch:15}, {wch:10}, {wch:15}, {wch:15}, 
        {wch:15}, {wch:15}, {wch:15}, {wch:15}, {wch:15}, {wch:15}, {wch:15}, {wch:15}, {wch:15}, 
        {wch:15}, {wch:15}, {wch:15}, {wch:20}, {wch:20}, {wch:20}, {wch:20}, {wch:20}, {wch:20}, 
        {wch:20}, {wch:20}, {wch:20}, {wch:25}, {wch:25}, {wch:18}, {wch:18}, {wch:18}, {wch:18}, 
        {wch:18}, {wch:20}, {wch:20}, {wch:18}, {wch:18}, {wch:18}, {wch:18}, {wch:18}, {wch:18},
        {wch:25}, {wch:25}, {wch:18}, {wch:18}, {wch:18}, {wch:18}, {wch:18}, {wch:18}, {wch:18},  
        {wch:11}, {wch:11}, {wch:27}, {wch:18}, {wch:18}, {wch:18}, {wch:18}, {wch:11}, {wch:11},  
        {wch:25}, {wch:11}, {wch:18}, {wch:18}, {wch:18}, {wch:18},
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
      XLSX.writeFile(wb, "หัวตารางนำเข้าข้อมูลนักเรียน.xlsx");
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
            this.exportExcel();
          }}
        />
      </>
    );
  }
}

export default ExportExcel;
