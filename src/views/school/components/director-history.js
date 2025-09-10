import React from "react";
import { Button, Toast, InputText } from "primereact";
import { Dialog } from "primereact/dialog";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Dropdown } from "primereact/dropdown";
import { Row, Col } from "../../../component/customComponent";
import { DirectorModel, AcademicYearModel } from "../../../models";
import dateFormat from "../../../utils/date-format";
import DatePicker from "react-multi-date-picker";
import thai from "../../../utils/date-thai-calendar/thai";
import thai_th from "../../../utils/date-thai-calendar/thai_th";
import { v4 as uuidv4 } from "uuid";
import Swal from "sweetalert2";
import { Loading } from "../../../component/customComponent";
import { create } from "@mui/material/styles/createTransitions";

const director_model = new DirectorModel();
const academic_year_model = new AcademicYearModel();

let user_local = localStorage.getItem("session-user");
const { username } = JSON.parse(user_local);
class DirectorHistory extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      director: [],
      loading: false,
    };
  }

  componentDidUpdate(props_old) {
    if (!props_old.show && this.props.show) {
      this._fetchData();
    }
  }

  async componentDidMount() {
    this._fetchData();
  }

  _fetchData = () =>
    this.setState({ loading: true }, async () => {
      let director = await director_model.getDirectorBy({ school_table_uuid: this.props.school_id });
      let academic_year = await academic_year_model.getAcademicYearBy({ school_table_uuid: this.props.school_id });
      if (!director || (Array.isArray(director.data) && director.data.length === 0)) {
        if (this.props.old_director) {
          director = [
            {
              temp_uuid: uuidv4(),
              director_table_uuid: "",
              director_name: this.props.old_director || "",
              academic_year_table_uuid: "",
              start_date: "",
              end_date: "",
              create_by: username,
            },
          ];
        } else {
          director = [];
        }
      } else {
        director = director.data;
      }
      this.setState({
        director: director,
        academic_year: academic_year.data,
        school_table_uuid: this.props.school_id,
      });
    });

  _handleClose = () => this.props.onClose();
  handleSubmit = (e) => {
    e.preventDefault();
  };

  render() {
    return (
      <>
        <Toast ref={(el) => (this.toast = el)} />
        <Dialog
          className="z-auto"
          header={`ทำเนียบผู้บริหาร${this.props.school_name}`}
          visible={this.props.show}
          style={{ width: "60vw", height: "85vh" }}
          onHide={() => this._handleClose()}
          draggable={false}
          footer={() => (
            <>
              {/* <Button type="submit" severity="primary" className={"m-1"} label="บันทึก" onClick={(e) => this.handleSubmit(e)} /> */}
              <Button type="" severity="secondary" className={"m-1"} label="ปิด" onClick={() => this._handleClose()} />
            </>
          )}
        >
          <DataTable
            value={Array.isArray(this.props.data) ? this.props.data : []}
            dataKey="director_table_uuid"
            sortField="start_date"
            sortOrder={1}
            paginator
            rows={5}
            rowsPerPageOptions={[5, 10, 25, 50]}
          >
            <Column header="ลำดับที่" body={(rowData, { rowIndex }) => rowIndex + 1} style={{ width: "100px" }} />
            <Column field="director_name" header="ชื่อ - สกุล" />
            <Column
              header="ดำรงตำแหน่ง"
              body={(rowData) => {
                const startYear = rowData.start_date ? parseInt(rowData.start_date.split("-")[0], 10) : "";
                const endYear = rowData.end_date ? parseInt(rowData.end_date.split("-")[0], 10) : "ปัจจุบัน";
                return `พ.ศ. ${startYear} - ${endYear}`;
              }}
            />
          </DataTable>
        </Dialog>
      </>
    );
  }
}

export default DirectorHistory;
