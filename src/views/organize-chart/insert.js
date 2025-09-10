import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Button,
  InputText,
  DataTable,
  Column,
  OrganizationChart,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { StaffModel, OrgChartModel, AttachmentModel } from "../../models";
import StaffModal from "./staff.modal";
import ScreenshotComponent from "../../component/customComponent/screenshot-component";
import blank_img from "../../assets/image/user.png";
const staff_model = new StaffModel();
const org_chart_model = new OrgChartModel();
const attachment_model = new AttachmentModel();
class Insert extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      show_modal: false,
      global_filter: "",
      data: [
        {
          expanded: true,
          type: "person",
          data: {
            image: `${blank_img}`,
            name: "เลือกบุคลากร",
            title: "-",
          },
          children: [],
        },
      ],
      selected_node: "",
      take_screenshot: false,
      create_by: "",
      school_table_uuid: "",
      image_upload: "",
      e: "",
      code: "",
      org_chart_table_uuid: "",
    };
  }
  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params;
      let staff = await staff_model.getStaffBy({ org_case: 1 });
      let org_chart = await org_chart_model.getOrgChartById({
        school_table_uuid: code,
      });
      let org_chart_table_uuid = "";
      org_chart.data[0]
        ? ({ org_chart_table_uuid } = org_chart.data[0])
        : (org_chart_table_uuid = "");
      let user_local = localStorage.getItem("session-user");
      const { username, school_table_uuid } = JSON.parse(user_local);
      this.setState({
        staff: staff.data,
        create_by: username,
        school_table_uuid,
        code,
        org_chart_table_uuid,
      });
    });
  handleScreenshot = (image) => {
    this.setState(
      {
        image_upload: image,
      },
      () => this.handleSubmit(this.state.e)
    );
  };
  handleSubmit = (e) => {
    e.preventDefault();
    this.checkSubmit() &&
      this.setState({ is_loading: true }, async () => {
        const res = await org_chart_model.insertOrgChart({
          school_table_uuid: this.state.code,
          ref_id: this.state.org_chart_table_uuid,
          create_by: this.state.create_by,
          attachments: [
            {
              file_name: "",
              ref_id: this.state.org_chart_table_uuid,
              base64: this.state.image_upload,
              create_by: this.state.create_by,
            },
          ],
        });
        if (res.require) {
          Swal.fire({ title: "บันทึกข้อมูลแล้ว !", icon: "success" });
          this.props.history.push(`/organize-chart/detail/${this.state.code}`);
        } else {
          this.setState({ is_loading: false }, () => {
            Swal.fire({
              title: "เกิดข้อผิดพลาด !",
              text: "ไม่สามารถดำเนินการได้ !",
              icon: "error",
            });
          });
        }
      });
  };
  checkSubmit = () => {
    if (this.state.data[0].data.name == "เลือกบุคลากร") {
      Swal.fire({
        title: "กรุณาเลือกบุคลากร !!!",
        icon: "warning",
      });
      return false;
    } else {
      return true;
    }
  };
  addChildToSelectedNode = (data) => {
    let { staff } = data;
    if (this.state.selected_node) {
      console.log(staff);
      const new_node = {
        children: [],
        type: "person",
        expanded: true,
        data: {
          image: `${staff.base64 ? staff.base64 : blank_img}`,
          name: `${staff.title_name} ${staff.first_name} ${staff.last_name}`,
          title: staff.position_name,
        },
      };
      const new_data = [...this.state.data];
      const findAndAddChild = (nodes) => {
        for (let i = 0; i < nodes.length; i++) {
          const current_node = nodes[i];
          if (current_node === this.state.selected_node) {
            current_node.children = current_node.children || [];
            current_node.children.push(new_node);
            return true;
          } else if (current_node.children) {
            if (findAndAddChild(current_node.children)) return true;
          }
        }
        return false;
      };
      //recursive
      findAndAddChild(new_data);
      this.setState({
        data: new_data,
      });
    }
  };
  _changeSelected(val, name) {
    var state = this.state;
    state[name] = val.value;
    this.setState({
      ...state,
    });
  }

  render() {
    const header = (
      <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            className={"border-round-3xl p-inputtext-sm"}
            type="search"
            onInput={(e) => this.setState({ global_filter: e.target.value })}
            placeholder="Search..."
          />
        </span>
      </div>
    );
    const nodeTemplate = (node) => {
      if (node.type === "person") {
        return (
          <div
            className="flex flex-column p-2 border-round shadow-2"
            style={{
              minWidth: "120px",
              textAlign: "center",
              whiteSpace: "nowrap",
              display: "flex",
              flexDirection: "column",
              alignItems: "center", 
              justifyContent: "center", 
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",  
                justifyContent: "center",
              }}
            >
              <img
                alt=""
                src={node.data.image}
                className="mb-2 border-circle"
                style={{
                  width: "50px",
                  height: "50px",
                  objectFit: "cover",
                }}
              />
            </div>
            <span className="font-bold text-sm md:text-base">{node.data.name}</span>
            <span className="text-xs md:text-sm text-gray-600">{node.data.title}</span>
          </div>
        );
      }
      return node.label;
    };
    
    return (
      <>
        <Breadcrumbs
          separator={<NavigateNextIcon fontSize="small" />}
          aria-label="breadcrumb"
        >
          <Link style={{ textDecoration: "none" }} to="/">
            หน้าหลัก
          </Link>
          <Typography component="div">แผนผังองค์กร</Typography>
        </Breadcrumbs>
        <div className="card overflow-x-auto">
          <div className="ml-8 mt-8">
            <h1>เพิ่มข้อมูลผังองค์กร</h1>
          </div>

          <div
            className="overflow-auto"
            style={{ maxWidth: "100%", minWidth: "300px" }}
          >
            <ScreenshotComponent
              onImageCapture={this.handleScreenshot}
              captureScreenshot={this.state.take_screenshot}
              setCaptureScreenshot={(value) =>
                this.setState({ take_screenshot: value })
              }
            >
              <OrganizationChart
                style={{ paddingTop: "2rem", width: "100%", minWidth: "400px" }}
                value={this.state.data}
                selectionMode="single"
                onNodeSelect={(e) =>
                  this.setState({ selected_node: e.node, show_modal: true })
                }
                nodeTemplate={nodeTemplate}
              />
            </ScreenshotComponent>
          </div>

          <div className="flex justify-content-end mt-2 p-2">
            <Button
              type="submit"
              severity="success"
              label="บันทึก"
              className="mr-2 mb-1 h-2rem"
              onClick={(e) => this.setState({ take_screenshot: true, e })}
            />
            <Button
              severity="danger"
              label="ยกเลิก"
              className="mr-1 mb-1 h-2rem"
              onClick={() => window.history.back()}
            />
          </div>
        </div>

        <div className="card overflow-x-auto mt-3">
          <div className="ml-8 mt-8">
            <h1>เลือกบุคลากร</h1>
          </div>

          <DataTable
            value={this.state?.staff}
            paginator
            rows={10}
            rowsPerPageOptions={[10, 20, 30, 50]}
            header={header}
            globalFilter={this.state.global_filter}
            size="small"
            className="datatable-responsive p-3"
            responsiveLayout="scroll"
            style={{ minWidth: "600px", width: "100%" }}
            emptyMessage="ไม่พบบุคลากร."
          >
            <Column
              field=""
              header="ลำดับ"
              body={(row, idx) => idx.rowIndex + 1}
            />
            <Column
              field={(row) =>
                `${row.title_name} ${row.first_name} ${row.last_name}`
              }
              header="ชื่อ"
            />
            <Column field={(row) => `${row.position_name}`} header="ตำแหน่ง" />
            <Column
              field=""
              header="การจัดการ"
              body={(row) => (
                <Button
                  icon="pi pi-plus"
                  className="h-2rem"
                  rounded
                  text
                  onClick={() =>
                    this.setState({
                      data: [
                        {
                          expanded: true,
                          type: "person",
                          data: {
                            image: `${row.base64 ?? blank_img}`,
                            name: `${row.title_name} ${row.first_name} ${row.last_name}`,
                            title: `${row.position_name}`,
                          },
                          children: [],
                        },
                      ],
                    })
                  }
                />
              )}
            />
          </DataTable>
        </div>

        <StaffModal
          show={this.state.show_modal}
          onSave={this.addChildToSelectedNode}
          onClose={() => this.setState({ show_modal: false })}
        />
      </>
    );
  }
}
export default Insert;
