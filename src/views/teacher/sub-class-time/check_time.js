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
import dateFormat from "../../../utils/date-format";
import { Loading } from "../../../component/customComponent"
import { TeacherTimeModel, StaffModel } from "../../../models/base"
import { Row } from "reactstrap"
const staff_model = new StaffModel()
const teacher_time_model = new TeacherTimeModel()
const check_year_term = localStorage.getItem("check_year_term")
const check_year = check_year_term.substring(0,4)
const check_term = check_year_term.substring(5,check_year_term.length)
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
            let { code1, code2 } = this.props.match.params
            let staff = await staff_model.getStaffBy();
            let teacher_time = await teacher_time_model.getTeacherTimeSubjectBy({
                classroom_table_uuid: code1,
                subject_table_uuid: code2,
                academic_year_name: check_year,
                academic_year_term: check_term,
            });
            this.setState({
                teacher_time: teacher_time.data,
                staff: staff.data,
            });
            this.state.loading = false;
        });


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
                        const res = await teacher_time_model.deleteTeacherTimeById({
                            teacher_time_table_uuid: code,
                        });
                        if (res.require) {
                            Swal.fire({
                                title: "ลบรายการแล้ว !",
                                text: "",
                                icon: "success",
                                showConfirmButton: false,
                                timer: 2000,
                            }).then((v) => {
                                this._fetchData();
                            });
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
                                    });
                                }
                            );
                        }
                    })
            }
        );
    };
    _changeSelected(val, name) {
        var state = this.state
        state[name] = val.value
        this.setState({
            ...state,
        })
    }

    formatDate = (rowData) => {
        let yearData = parseInt(dateFormat.toFormat(rowData.create_date, "YYYY")) + 543
        return (
            dateFormat.toFormat(rowData.checkname_day, "DD/MM/YYYY")
        )
    }

    formatTime = (rowData) => {
        const createDate = new Date(rowData.create_date);
        createDate.setHours(createDate.getHours());
        const formattedTime = dateFormat.toFormat(rowData.checkname_time, "HH:mm");
        return formattedTime;
    };

    onRowSelect = (event) => {
        this.props.history.push(
            `/sub-class-time/detail/${event.data.teacher_time_table_uuid}/${event.data.classroom_table_uuid}`
        );
        this.setState({
            selectedProduct: event.data,
        });
    };

    render() {
        const { permission_edit, permission_view, permission_delete } = this.props.PERMISSION
        let items = []
        if (permission_view == '1' ) {
            items.push({
                label: 'รายละเอียด',
                icon: 'pi pi-plus',
                command: () => {
                    this.props.history.push(`/sub-class-time/detail/${this.state.idSetteacher_time_table_uuid}/${this.state.idSetclassroom_table_uuid}`);
                }
            })
        }
        if (permission_edit == '1' ) {
            items.push({
                label: 'แก้ไขเวลาเรียน',
                icon: 'pi pi-user-edit',
                command: () => {
                    this.props.history.push(`/sub-class-time/update/${this.state.idSetteacher_time_table_uuid}/${this.state.idSetclassroom_table_uuid}`);
                }
            })
        }
        if (permission_delete == "1" ) {
            items.push({
                label: "ลบ",
                icon: "pi pi-times",
                command: () => {
                    this._onDelete(this.state.idSetteacher_time_table_uuid);
                },
            });
        }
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
                        <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/" >
                            หน้าหลัก
                        </Link>
                        {/* <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to={`/sub-class-time/${this.state.staff_table_uuid}`}>
                            ข้อมูลเวลาเรียน
                        </Link> */}
                        <Button
                            className="p-button-text p-0"
                            style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }}
                            onClick={() => this.props.history.goBack()}
                        >
                            ข้อมูลเวลาเรียน
                        </Button>
                        <Typography component='div' style={{ fontWeight: "bold" }}>
                            รายละเอียดเวลาเรียนแต่ละห้อง
                        </Typography>
                    </Breadcrumbs>
                    <Card title="รายละเอียดเวลาเรียนแต่ละห้อง" className={"shadow-3 mt-3"}>
                        <Row>
                            <DataTable
                                value={this.state?.teacher_time}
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
                                <Column field="classroom_name" sortable header="ห้องเรียน" ></Column>
                                <Column field="subject_name" sortable header="วิชา" ></Column>
                                <Column field={this.formatDate}  header="วันเดือนปี" ></Column>
                                <Column field={this.formatTime}  header="เวลา" ></Column>
                                <Column field="academic_year_name"  header="ปี" ></Column>
                                <Column field="academic_year_term"  header="ภาค" ></Column>
                                {/* dateFormat.toFormat(complete_date, "YYYY-MM-DD"), */}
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
                                                    this.menu.toggle(event);
                                                    this.setState({
                                                        idSet: rowData.classroom_table_uuid,
                                                        idSet1: rowData.subject_table_uuid,
                                                        idSetteacher_time_table_uuid: rowData.teacher_time_table_uuid,
                                                        idSetclassroom_table_uuid: rowData.classroom_table_uuid,
                                                    });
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
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "end",
                        }}
                    >
                        {/* <Link to={`/sub-class-time/${this.state.staff_table_uuid}`}> */}
                        <Button
                            type="button"
                            severity="danger"
                            className={"m-1"}
                            label="ย้อนกลับ"
                            onClick={() => this.props.history.goBack()}
                        />
                        {/* </Link> */}
                    </div>

                </>
            </>
        )
    }
}

export default ViewComponent
