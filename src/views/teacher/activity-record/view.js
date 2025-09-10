import React from "react"
import { Link } from "react-router-dom"
import { Card, Button, InputText, DataTable, Column, Menu } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Loading } from "../../../component/customComponent"
import { PeriodModel } from "../../../models"
const period_model = new PeriodModel()
class ViewComponent extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      group_data: [],
      group_data_filter: [],
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let user_local = localStorage.getItem("session-user")
      let { staff_table_uuid } = JSON.parse(user_local)
        ? JSON.parse(user_local)
        : ""
      let { code } = this.props.match.params
      const period = await period_model.getPeriodById({
        staff_table_uuid: code, period_type: "2" ? code : staff_table_uuid, period_type: "2"
      })
      const group_data = period.data.reduce((result, item) => {
        const {
          subject_code,
          subject_name,
          classroom_name,
          classroom_table_uuid,
          subject_table_uuid,
          schedule_create,
          academic_year_name,
          academic_year_term,
          period_type
        } = item
        const exist_item = result.find(
          (group) =>
            group.classroom_name === classroom_name && group.subject_code === subject_code && group.academic_year_term === academic_year_term
        )
        if (!exist_item) {
          result.push({
            subject_code,
            subject_name,
            classroom_name,
            classroom_table_uuid,
            subject_table_uuid,
            schedule_create,
            academic_year_name,
            academic_year_term,
            period_type
          })
        }
        return result
      }, [])
      let group_data_filter = group_data.filter(
        (item) => item.subject_code != ""
      )
      this.setState({
        group_data_filter,
        loading: false,
      })
    })

  formatDate = (rowData) => {
    const createDate = new Date(rowData.schedule_create);
    createDate.setUTCHours(createDate.getUTCHours() + 7);
    const createYear = createDate.getFullYear();

    return createYear;
  };

  onRowSelect = (event) => {
    this.props.history.push(
      `/activity-record/detail/${event.data.classroom_table_uuid}/${event.data.subject_table_uuid}/${event.data.academic_year_name}/${event.data.academic_year_term}/${event.data.period_type}`
    );
    this.setState({
      selectedProduct: event.data,
    });
  };

  render() {
    const { permission_delete, permission_edit, permission_view, permission_add } = this.props.PERMISSION
    let items = []
    if (permission_edit == "1" || permission_add === 1 || true ) {
      items.push({
        label: "บันทึกผลกิจกรรม",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(
            `/activity-record/update/${this.state.idSet}/${this.state.idSet1}/${this.state.idSet2}/${this.state.idSet3}/${this.state.idSet4}`
          )
        },
      })
    }
    if (permission_view == "1"|| true ) {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(
            `/activity-record/detail/${this.state.idSet}/${this.state.idSet1}/${this.state.idSet2}/${this.state.idSet3}/${this.state.idSet4}`
          )
        },
      })
    } 
    const header = (
      <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            className={"input-text-sm border-round-3xl"}
            type="search"
            onInput={(e) => this.setState({ global_filter: e.target.value })}
            placeholder="Search..."
          />
        </span>
      </div>
    )
    
    return (
      <>
        <Loading show={this.state.loading} />
        <>
          <Breadcrumbs
            separator={<NavigateNextIcon fontSize="small" />}
            aria-label="breadcrumb"
          >
            <Link
              style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }}
              to="/"
            >
              หน้าหลัก
            </Link>
            <Typography component="div" style={{ fontWeight: "bold" }}>
              บันทึกผลกิจกรรม
            </Typography>
          </Breadcrumbs>
          <Card title="บันทึกผลกิจกรรม" className="shadow-3">
            <DataTable
              value={this.state?.group_data_filter}
              tableStyle={{ minWidth: "50rem" }}
              paginator
              selectionMode="single"
              selection={this.state.selectedProduct}
              onSelectionChange={(e) =>
                this.setState({ selectedProduct: e.value })
              }
              onRowSelect={this.onRowSelect}
              rows={10}
              rowsPerPageOptions={[10, 20, 30, 50]}
              header={header}
              globalFilter={this.state.global_filter}
              size="small"
              className={"text-center"}
            >
              <Column
                field=""
                header="ลำดับ"
                body={(row, idx) => idx.rowIndex + 1}
              ></Column>
              <Column field="subject_code" sortable header="รหัสวิชา"></Column>
              <Column field="subject_name" sortable header="วิชา"></Column>
              <Column field="classroom_name" sortable header="ชั้นเรียน"></Column>
              <Column header="ปีการศึกษา" sortable body={(rowData) => `${rowData.academic_year_name}/${rowData.academic_year_term}`} />
              <Column
                field=""
                header="การจัดการ"
                body={(rowData) => (
                  <div>
                    <Menu
                      model={items}
                      popup
                      ref={(el) => (this.menu = el)}
                      id="popup_menu"
                    />
                    <Button
                      label=""
                      icon="pi pi-ellipsis-h"
                      className="p-button-sm p-button-outlined p-button-secondary"
                      style={{ height: "0.5rem", weight: "0.5rem" }}
                      onClick={(event) => {
                        this.menu.toggle(event)
                        this.setState({
                          idSet: rowData.classroom_table_uuid,
                          idSet1: rowData.subject_table_uuid,
                          idSet2: rowData.academic_year_name,
                          idSet3: rowData.academic_year_term,
                          idSet4: rowData.period_type

                        })
                      }}
                      aria-controls="popup_menu"
                      aria-haspopup
                    />
                  </div>
                )}
              />
            </DataTable>
          </Card>
        </>
      </>
    )
  }
}

export default ViewComponent
