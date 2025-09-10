import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import {
  Card,
  Button,
  InputText,
  DataTable,
  Column,
  Menu,
} from "primereact"
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Typography from '@mui/material/Typography';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { Loading } from "../../component/customComponent"
import { DesirableCharacteristicsModel, TitleModel } from "../../models/base"
import { Row } from "reactstrap"
let user_local = localStorage.getItem("session-user");
let check_school_table_uuid = localStorage.getItem("check_school_table_uuid");
const { username } = JSON.parse(user_local);
const desirable_characteristics_model = new DesirableCharacteristicsModel()
const title_model = new TitleModel()
class ViewComponent extends React.Component {

  constructor(props) {
    super(props)
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params;
      let desirable_characteristics = await desirable_characteristics_model.getDesirableCharacteristicsWithBehaviorBy()
      let titleData = await title_model.getTitleBy()

      this.setState({
        buildingTypeData: titleData.eNum.enum_building_type,
        desirable_characteristics: desirable_characteristics.data
      })
      this.state.loading = false
    })

  _onSubmit = async (e) => {
    e.preventDefault();
    const desirableObject = {
      is_active: false,
      create_by: username,
      school_table_uuid: check_school_table_uuid,
    };

    try {
      this.setState({ loading: true });
      const res = await desirable_characteristics_model.insertDesirableCharacteristics(desirableObject);
      const insertId = res.data.insertId;
      this.props.history.push(`/desirable-characteristics/insert/${insertId}`);
    } catch (error) {

      console.error('Error inserting data:', error);
    } finally {
      this.setState({ loading: false });
    }
  };


  _onDelete = (code) => {

    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันลบรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(
      ({ value }) => {
        value &&
          this.setState({ loading: false }, async () => {
            const res = await desirable_characteristics_model.deleteDesirableCharacteristicsById({ desirable_characteristics_table_uuid: code })
            if (res.require) {
              Swal.fire({
                title: "ลบรายการแล้ว !",
                text: "",
                icon: "success",
                showConfirmButton: false,
                timer: 2000,
              }).then((v) => {
                this._fetchData();
              })
            } else {
              this.setState(
                {
                  loading: false,
                },
                () => {
                  Swal.fire({
                    title: "เกิดข้อผิดพลาด !",
                    text: "ไม่สามารถดำเนินการได้ !",
                    icon: "error",
                  })
                }
              )
            }
          })
      }
    )
  }
  _changeSelected(val, name) {
    var state = this.state
    state[name] = val.value
    this.setState({
      ...state,
    })
  }

  levelTemplate = (rowData) => {
    return rowData.level === "1" ? "ม.ต้น" : rowData.level === "2" ? "ม.ปลาย" : "";
  };

  onRowSelect = (event) => {
    this.props.history.push(
      `/desirable-characteristics/detail/${event.data.desirable_characteristics_table_uuid}`
    );
    this.setState({
      selectedProduct: event.data,
    });
  };

  render() {
    const { permission_delete, permission_edit, permission_view, permission_add } = this.props.PERMISSION
    const header = (
      <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            className={"border-round-3xl"}
            type="search"
            onInput={(e) => this.setState({ global_filter: e.target.value })}
            placeholder="Search..."
          />
        </span>
        {permission_add === 1 ? (
        <span >
          <Button
            type="submit"
            style={{ display: "flex", marginLeft: "auto" }}
            className={""}
            label="เพิ่ม"
            severity="success"
            rounded
            size="small"
            onClick={this._onSubmit}
          />
        </span>
        ) : null}
      </div>
    )

    let items = []
    if (permission_view == '1' ) {
      items.push({
        label: 'รายละเอียด',
        icon: 'pi pi-plus',
        command: () => {
          this.props.history.push(`/desirable-characteristics/detail/${this.state.idSet}`)
        }
      })
    }
    if (permission_edit == '1' ) {
      items.push({
        label: 'แก้ไข',
        icon: 'pi pi-user-edit',
        command: () => {
          this.props.history.push(`/desirable-characteristics/update/${this.state.idSet}`)
        }
      })
    }
    if (permission_delete == '1' ) {
      items.push({
        label: 'ลบ',
        icon: 'pi pi-times',
        command: () => {
          this._onDelete(this.state.idSet)
        }
      })
    }

    const formatDateStart = (rowData) => {
      var today = new Date();
      let pickdt = new Date(rowData.complete_date);

      var timeDiff = Math.abs(today.getTime() - pickdt.getTime());
      var days = Math.floor(timeDiff / (1000 * 3600 * 24));
      var months = Math.floor(days / 30.44);
      var years = Math.floor(months / 12);
      months = months % 12;
      days = Math.floor(days % 30.44)
      return (
        <span>
          {`${years + " ปี " + months + " เดือน " + days + " วัน"}`}
        </span>
      )
    }

    const buildingTypeName = (rowData) => {
      let dataCheckType = ""
      this.state.buildingTypeData.forEach((e) => {
        if (rowData.building_type == e.id) {
          dataCheckType = e.name
        }
      });
      return (dataCheckType)
    }



    return (
      <>
        <Loading show={this.state.loading} />
        {
          this.state.desirable_characteristics ?
            <>
              <Breadcrumbs
                separator={<NavigateNextIcon fontSize="small" />}
                aria-label="breadcrumb"
              >
                <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/" >
                  หน้าหลัก
                </Link>
                <Typography component='div' style={{ fontWeight: "bold" }}>
                  คุณลักษณะอันพึงประสงค์
                </Typography>
              </Breadcrumbs>
              <Card title="คุณลักษณะอันพึงประสงค์" className={"mt-1"} >
                <Row>
                  <DataTable
                    value={this.state?.desirable_characteristics}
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
                    <Column field="" header="ลำดับ" body={(row, idx) => idx.rowIndex + 1}></Column>
                    <Column field="desirable_characteristics_name" sortable header="คุณลักษณะอันพึงประสงค์"></Column>
                    <Column field="sum_credit" sortable header="จำนวนตัวชี้วัด"></Column>
                    <Column field="sum_full_score" sortable header="คะแนนรวม"></Column>
                    <Column field="level" sortable header="ระดับชั้น" body={this.levelTemplate}></Column>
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
                              this.setState({ idSet: rowData.desirable_characteristics_table_uuid })
                            }}
                            aria-controls="popup_menu"
                            aria-haspopup
                          />
                        </div>
                      )}
                    />
                  </DataTable>
                </Row>
              </Card>
            </>
            : null
        }
      </>
    )
  }
}

export default ViewComponent
