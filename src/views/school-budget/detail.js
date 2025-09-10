import React from "react";
import { Link} from "react-router-dom";
import {
    Card,
    Dropdown,
    InputText,
    InputTextarea,
    InputNumber,
    Column,
    DataTable,
    Button
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent"
import { Col, FormGroup, Row } from "reactstrap";
import {
    SchoolBudgetModel,
    SchoolModel,
    TitleModel,
} from "../../models/base";
const title_model = new TitleModel()
const school_budget_model = new SchoolBudgetModel()
const school_model = new SchoolModel();
let user_local = localStorage.getItem("session-user");
const { username } = JSON.parse(user_local);
class DetailComponent extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            loading: true,
            pagination: {
                current: 1,
                pageSize: 15,
            },
        };
    }

    async componentDidMount() {
        this._fetchData();
    }
    _fetchData = (params = { pagination: this.state.pagination }) =>
        this.setState({ loading: true }, async () => {
            let { code } = this.props.match.params;
            let schoolBudgetData = await school_budget_model.getSchoolBudgetById({
                school_budget_table_uuid: code,
            });
            let schoolCountData = await school_budget_model.getSchoolBudgetBy({
                school_table_uuid: schoolBudgetData.data[0].school_table_uuid
            })
            let titleData = await title_model.getTitleBy()
            let schoolData = await school_model.getSchoolBy();
            const { school_table_uuid,
                school_budget_table_uuid,
                school_budget_type,
                school_budget_year,
                school_budget,
                description }
                = schoolBudgetData.data[0]
            this.setState({
                schoolCountData: schoolCountData.data,
                eNumSchoolBudgetType: titleData.eNum.enum_school_budget_type,
                schoolData: schoolData.data,
                school_table_uuid,
                school_budget_table_uuid,
                school_budget_type: parseInt(school_budget_type),
                school_budget_year,
                school_budget,
                description
            });
            this.state.loading = false
        });


    _changeSelected(val, name) {
        var state = this.state;
        state[name] = val.value;
        this.setState({
            ...state,
        });
    }

    checkType = (rowData) => {
        var dataType = ""
        this.state.eNumSchoolBudgetType.forEach(e => {
          if(rowData.school_budget_type == e.id){
            dataType = e.name
          }
        });
        return (dataType)
      };
      formatCurrency = (value) => {
        return new Intl.NumberFormat('th-TH').format(value);
      };
    render() {
        return (
            <>
                <Loading show={this.state.loading} />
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
                    <Link
                        style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }}
                        onClick={(e) => this.props.history.goBack()}
                    >
                        ข้อมูลการจัดสรรงบประมาณโรงเรียน
                    </Link>
                    <Typography component="div" style={{ fontWeight: "bold" }}>
                        รายละเอียดข้อมูลการจัดสรรงบประมาณโรงเรียน
                    </Typography>
                </Breadcrumbs>
                <Card title={"รายละเอียดข้อมูลการจัดสรรงบประมาณโรงเรียน"} className={"shadow-3"}>
                    <Row>
                        <Col md={12}>
                            <Row>
                                <Col md={3}>
                                    <FormGroup>
                                        <label
                                            htmlFor="locale-user"
                                            className="font-bold block mb-2"
                                        >
                                            โรงเรียน <span style={{ color: "red" }}>*</span>
                                        </label>
                                        <Dropdown
                                            style={{ height: "2.5rem" }}
                                            className={"p-inputtext-sm col-12 p-0"}
                                            value={this.state.school_table_uuid}
                                            options={this.state.schoolData}
                                            onChange={(e) => {
                                                this.setState({ school_table_uuid: e.target.value });
                                            }}
                                            optionLabel="school_name"
                                            optionValue="school_table_uuid"
                                            //showClear
                                            placeholder="เลือกโรงเรียน"
                                            disabled
                                        />
                                    </FormGroup>
                                </Col>
                                <Col md={3}>
                                    <FormGroup className="p-fluid">
                                        <label
                                            htmlFor="locale-user"
                                            className="font-bold block mb-2"
                                        >
                                            งบประมาณ
                                        </label>
                                        <InputNumber
                                            inputid="locale-user"
                                            style={{ height: "2.5rem" }}
                                            className={"w-full"}
                                            value={this.state.school_budget}
                                            onValueChange={(e) =>
                                                this.setState({ school_budget: e.target.value })
                                            }
                                            minFractionDigits={2}
                                            disabled
                                        />
                                    </FormGroup>
                                </Col>
                                <Col md={3}>
                                    <FormGroup>
                                        <label
                                            htmlFor="locale-user"
                                            className="font-bold block mb-2"
                                        >
                                            ปีงบประมาณ <span style={{ color: "red" }}>*</span>
                                        </label>
                                        <InputText
                                            type="text"
                                            style={{ height: "2.5rem" }}
                                            className={"p-inputtext-sm col-12"}
                                            value={this.state.school_budget_year || ""}
                                            onChange={(e) =>
                                                this.setState({ school_budget_year: e.target.value })
                                            }
                                            disabled
                                        />
                                    </FormGroup>
                                </Col>
                                <Col md={3}>
                                    <FormGroup>
                                        <label
                                            htmlFor="locale-user"
                                            className="font-bold block mb-2"
                                        >
                                            ประเภทงบประมาณรายจ่าย <span style={{ color: "red" }}>*</span>
                                        </label>
                                        <Dropdown
                                            style={{ height: "2.5rem" }}
                                            className={"p-inputtext-sm col-12 p-0"}
                                            value={this.state.school_budget_type}
                                            options={this.state.eNumSchoolBudgetType}
                                            onChange={(e) => {
                                                this.setState({
                                                    school_budget_type: e.target.value,
                                                });
                                            }}
                                            optionLabel="name"
                                            optionValue="id"
                                            //showClear
                                            placeholder="เลือกประเภท"
                                            disabled
                                        />
                                    </FormGroup>
                                </Col>
                            </Row>
                        </Col>
                        <Col md={12}>
                            <Row>
                                <Col md={6}>
                                    <FormGroup>
                                        <label
                                            htmlFor="locale-user"
                                            className="font-bold block mb-2"
                                        >
                                            รายละเอียด
                                        </label>
                                        <div className="card flex justify-content-center">
                                            <InputTextarea
                                                type="text"
                                                rows={5}
                                                cols={30}
                                                value={this.state.description || ""}
                                                onChange={(e) =>
                                                    this.setState({ description: e.target.value })
                                                }
                                                disabled
                                            />
                                        </div>
                                    </FormGroup>
                                </Col>
                            </Row>
                        </Col>
                    </Row>
                </Card>
                <Card  title="งบประมาณที่จัดสรร" className="mt-4 shadow-3">
                    <DataTable
                        size={"small"}
                        value={this.state?.schoolCountData}
                        tableStyle={{ minWidth: "50rem" }}
                        rows={10}
                        rowsPerPageOptions={[10, 20, 30, 50]}
                        globalFilter={this.state.global_filter}
                        paginator
                    >
                        <Column field={this.checkType} header="ประเภทค่าใช้จ่าย"></Column>
                        <Column field="school_budget" header="จำนวน" body={(rowData) => this.formatCurrency(rowData.school_budget)}></Column>
                        {/* <Column field="school_budget" header="จำนวน"></Column> */}
                 
                    </DataTable>
                </Card>
                
          <div
            style={{
              display: "flex",
              marginTop: "2rem",
              justifyContent: "end",
            }}
          >
             <Button
              type="button"
              severity="secondary"
              className={"m-1"}
              label="ย้อนกลับ"
              onClick={() => this.props.history.goBack()}
            />
          </div>
            </>
        );
    }
}

export default DetailComponent;
