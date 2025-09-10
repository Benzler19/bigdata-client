import React, { useState, useEffect } from "react";
import { StyledLink } from "./index.styled";
import { styled, useTheme } from "@mui/material/styles";
import Box from "@mui/material/Box";
import MuiDrawer from "@mui/material/Drawer";
import MuiAppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import MenuIcon from "@mui/icons-material/Menu";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import MuiAccordion from "@mui/material/Accordion";
import ListItemText from "@mui/material/ListItemText";
import ListItemButton from "@mui/material/ListItemButton";
import Grid from "@mui/material/Grid";
import Tab from "@mui/material/Tab";
import Tooltip from "@mui/material/Tooltip";
import MuiAccordionSummary from "@mui/material/AccordionSummary";
import MuiAccordionDetails from "@mui/material/AccordionDetails";
import ArrowForwardIosSharpIcon from "@mui/icons-material/ArrowForwardIosSharp";
import PropTypes from "prop-types";
import Tabs from "@mui/material/Tabs";
import { AuthConsumer } from "../role-access/authContext";
import { TheContent } from "./index";
import { Link } from "react-router-dom";
import accessMenu from "./menu";
import Container from "@mui/material/Container";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import AccountCircle from "@mui/icons-material/AccountCircle";
import Menu from "@mui/material/Menu";
import LogoutIcon from "@mui/icons-material/Logout";
import MoreIcon from "@mui/icons-material/MoreVert";
import Swal from "sweetalert2";
import { Dropdown } from "primereact";
import { SchoolModel, AcademicYearModel, LogLoginModel } from "../models/base";
import { Sidebar } from "primereact";
import { useHistory } from "react-router-dom";
const school_model = new SchoolModel();
const academic_year_model = new AcademicYearModel();
const log_login_model = new LogLoginModel();

const serialized = localStorage.getItem("session-user");
let parsedData = null;
if (serialized) {
  parsedData = JSON.parse(serialized);
}

{
  parsedData && parsedData.first_name ? (
    <div>{parsedData.first_name}</div>
  ) : (
    <div>Username not found</div>
  );
}

function Copyright(props) {
  return (
    <div className="flex justify-content-center align-items-center text-sm">
      <label>
        © Copyright 2012 - 2025 | องค์การบริหารส่วนจังหวัดนครราชสีมา by{" "}
      </label>
      <a
        href="https://www.koratpao.go.th/"
        target="_blank"
        rel="noopener noreferrer"
        style={{ marginLeft: "5px", marginRight: "5px" }}
      >
        สำนักศึกษา
      </a>
      {new Date().getFullYear()}
    </div>
    // <Typography
    //   component="div"
    //   variant="body2"
    //   color="text.secondary"
    //   align="center"
    //   {...props}
    // >
    //   {/* {"© - BDT web Application | v.1.1.0.0 | Power by Thai Akitech Pro | Dev"} */}
    //   {" © Copyright 2012 - 2025 | องค์การบริหารส่วนจังหวัดนครราชสีมา by "}
    //   <a
    //     href="https://www.koratpao.go.th/"
    //     target="_blank"
    //     rel="noopener noreferrer"
    //   >
    //     สำนักศึกษา
    //   </a>
    //   {" | All Rights Reserved | Powered by "}
    //   {new Date().getFullYear()}
    //   {"."}
    // </Typography>
  );
}
const Accordion = styled((props) => (
  <MuiAccordion disableGutters elevation={0} square {...props} />
))(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,

  "&:not(:last-child)": {
    borderBottom: 0,
  },
  "&:before": {
    display: "none",
  },
}));

const AccordionSummary = styled((props) => (
  <MuiAccordionSummary
    expandIcon={<ArrowForwardIosSharpIcon sx={{ fontSize: "0.9rem" }} />}
    {...props}
  />
))(({ theme }) => ({
  backgroundColor:
    theme.palette.mode === "dark"
      ? "rgba(255, 255, 255, .05)"
      : "rgba(0, 0, 0, .03)",
  flexDirection: "row-reverse",
  "& .MuiAccordionSummary-expandIconWrapper.Mui-expanded": {
    transform: "rotate(90deg)",
  },
  "& .MuiAccordionSummary-content": {
    marginLeft: theme.spacing(1),
  },
}));

const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({
  padding: theme.spacing(2),
  borderTop: "1px solid rgba(0, 0, 0, .125)",
}));

const drawerWidth = 290;

const openedMixin = (theme) => ({
  width: drawerWidth,
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: "hidden",
});

const closedMixin = (theme) => ({
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: "hidden",
  width: `calc(${theme.spacing(7)} + 1px)`,
  [theme.breakpoints.up("sm")]: {
    width: `calc(${theme.spacing(7.5)} + 1px)`,
  },
});

const DrawerHeader = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  padding: theme.spacing(0, 1),

  ...theme.mixins.toolbar,
}));

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  zIndex: theme.zIndex.drawer + 1,
  transition: theme.transitions.create(["width", "margin"], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
    transition: theme.transitions.create(["width", "margin"], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

const Drawer = styled(MuiDrawer, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  width: drawerWidth,
  flexShrink: 0,
  whiteSpace: "nowrap",
  boxSizing: "border-box",
  ...(open && {
    ...openedMixin(theme),
    "& .MuiDrawer-paper": openedMixin(theme),
  }),
  ...(!open && {
    ...closedMixin(theme),
    "& .MuiDrawer-paper": closedMixin(theme),
  }),
}));

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`vertical-tabpanel-${index}`}
      aria-labelledby={`vertical-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 0 }}>
          <div>{children}</div>
          {/* <Typography component="div">{children}</Typography> */}
        </Box>
      )}
    </div>
  );
}

TabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired,
};

function a11yProps(index) {
  return {
    id: `vertical-tab-${index}`,
    "aria-controls": `vertical-tabpanel-${index}`,
  };
}

const TheSidebar = ({ PERMISSIONS, USER }) => {
  const [role_id, setRoleId] = useState(null);
  const [navigations, setNavigation] = useState([]);
  const [academicYearNames, setAcademicYearNames] = React.useState("");
  const [schoolNames, setSchoolNames] = React.useState("");
  const [schoolData, setSchoolData] = useState([]);
  const [academicYearData, setAcademicYearData] = useState([]);
  const [checkKKK, setCheckKKK] = useState(true);
  const [nameSchool, setNameSchool] = useState([]);
  const history = useHistory();
  const [visibleRight, setVisibleRight] = useState(false);
  const [parsedData, setParsedData] = useState(null);
  const toggleSidebar = () => {
    setVisibleRight(!visibleRight);
  };
  const [state, setState] = useState({
    login_data: [],
  });
  const checkSideBar = [0, 1, 2, 3, 4, 5, 6, 7];
  const showIconSideBar = [
    "pi-building",
    "pi-user",
    "pi-slack",
    "pi-book",
    "pi-chart-bar",
    "pi-file",
    "pi-chart-line",
    "pi-upload",
    // "pi-cog",
    // "pi-align-justify",
  ];
  const showTitleSideBar = [
    "แผงควบคุมหลัก",
    "ระบบข้อมูลนักเรียน",
    "ระบบข้อมูลบุคลากร",
    "ระบบข้อมูลงานวิชาการ",
    "ทะเบียนสินทรัพย์",
    "ผลงานและรางวัล",
    "รายงาน",
    "อัปโหลด",
    // "Blank",
    // "Blank",
  ];

  useEffect(() => {
    const serialized = localStorage.getItem("session-user");
    if (serialized) {
      const data = JSON.parse(serialized);
      setParsedData(data);
      setRoleId(data.role_id);
    }
    if (serialized) {
      const data = JSON.parse(serialized);
      if (data && data.first_name) {
        setParsedData(data);
        setRoleId(data.role_id);
      }
    }
    if (checkKKK) {
      setCheckKKK(false);
      fetchData();
    }
  }, [PERMISSIONS, USER, checkKKK]);

  const fetchData = async () => {
    try {
      const serialized = localStorage.getItem("session-user");
      const data = JSON.parse(serialized);
      setNavigation(accessMenu({ PERMISSIONS, USER, checkKKK }));
      let result = await school_model.getSchoolCheckBy();
      let login_data = await log_login_model.getLogLoginBy();
      const today = new Date();
      const todayStr = today.toISOString().slice(0, 10); // "YYYY-MM-DD"
      const filtered = login_data.data.filter((item) => {
        return item.date_time.slice(0, 10) === todayStr;
      });
      setState({
        ...state,
        login_data: filtered,
      });
      const filter_school =
        data.role_id === "7"
          ? result.data
          : result.data.filter(
              (item) => item.school_name !== "Thai Akitech Pro"
            );
      setSchoolData(filter_school);
      let check_school_show = localStorage.getItem("check_school_table_uuid");
      if (result.data.length == 1) {
        let academicYear = await academic_year_model.getAcademicYearBy({
          school_table_uuid: result.data[0].school_table_uuid,
        });
        setAcademicYearData(academicYear.data);
        setSchoolNames(result.data[0].school_table_uuid);
        setNameSchool(result.data);
        localStorage.setItem(
          "check_school_table_uuid",
          result.data[0].school_table_uuid
        );

        if (
          localStorage.getItem("check_academic_year_table_uuid") == "" ||
          localStorage.getItem("check_academic_year_table_uuid") == null ||
          localStorage.getItem("check_academic_year_table_uuid") == undefined ||
          localStorage.getItem("check_academic_year_table_uuid") == "undefined"
        ) {
          localStorage.setItem(
            "check_academic_year_table_uuid",
            academicYear.data[0].academic_year_table_uuid
          );
          localStorage.setItem(
            "check_year_term",
            academicYear.data[0].academic_year_name +
              "/" +
              academicYear.data[0].academic_year_term
          );
        }
      } else if (
        result.data.length != 1 &&
        check_school_show != "" &&
        check_school_show != null
      ) {
        let academicYear = await academic_year_model.getAcademicYearBy({
          school_table_uuid: check_school_show,
        });
        setAcademicYearData(academicYear.data);
        if (
          localStorage.getItem("check_academic_year_table_uuid") == "" ||
          localStorage.getItem("check_academic_year_table_uuid") == null ||
          localStorage.getItem("check_academic_year_table_uuid") == undefined ||
          localStorage.getItem("check_academic_year_table_uuid") == "undefined"
        ) {
          localStorage.setItem(
            "check_academic_year_table_uuid",
            academicYear.data[0].academic_year_table_uuid
          );
          localStorage.setItem(
            "check_year_term",
            academicYear.data[0].academic_year_name +
              "/" +
              academicYear.data[0].academic_year_term
          );
        }
      } else if (
        data.school_table_uuid == "ecaca4ed-16f3-4985-93b6-8da669a53c7d"
      ) {
        let academicYear = await academic_year_model.getAcademicYearBy({
          school_table_uuid: data.school_table_uuid,
        });
        setAcademicYearData(academicYear.data);
        setSchoolNames(data.school_table_uuid);
        setNameSchool(filter_school);
        localStorage.setItem("check_school_table_uuid", data.school_table_uuid);

        if (
          localStorage.getItem("check_academic_year_table_uuid") == "" ||
          localStorage.getItem("check_academic_year_table_uuid") == null ||
          localStorage.getItem("check_academic_year_table_uuid") == undefined ||
          localStorage.getItem("check_academic_year_table_uuid") == "undefined"
        ) {
          localStorage.setItem(
            "check_academic_year_table_uuid",
            academicYear.data[0].academic_year_table_uuid
          );
          localStorage.setItem(
            "check_year_term",
            academicYear.data[0].academic_year_name +
              "/" +
              academicYear.data[0].academic_year_term
          );
        }
      }

      if (showSchool == "") {
        localStorage.setItem("check_school_table_uuid", "");
      }
      if (showAcademicYear == "") {
        localStorage.setItem("check_academic_year_table_uuid", "");
        localStorage.setItem("check_year_term", "");
      }
    } catch (error) {}
  };

  // เช็คโรงเรียน
  const onChangeSchool = async (e) => {
    localStorage.setItem("check_school_table_uuid", e);

    setCheckKKK(true);
    Swal.fire({
      icon: "success",
      title: "กรุณารอสักครู่",
      showConfirmButton: false,
      timer: 2000,
    }).then(({ value }) => {
      value && fetchData();
      window.location.reload();
    });
  };

  // ปีภาคเรียน check_academic_year_table_uuid
  const onChangeAcademicYear = async (e) => {
    let dataYear = "";
    await academicYearData?.map((item, index) => {
      if (item.academic_year_table_uuid == e) {
        dataYear = item.academic_year_name + "/" + item.academic_year_term;
      }
    });
    localStorage.setItem("check_academic_year_table_uuid", e);
    if (e) {
      localStorage.setItem("check_year_term", dataYear);
    } else {
      localStorage.setItem("check_year_term", undefined);
    }
    setCheckKKK(true);
    Swal.fire({
      icon: "success",
      title: "กรุณารอสักครู่",
      showConfirmButton: false,
      timer: 2000,
    }).then(({ value }) => {
      value && fetchData();
      window.location.reload();
    });
  };

  let showSchool = localStorage.getItem("check_school_table_uuid");
  let showAcademicYear = localStorage.getItem("check_academic_year_table_uuid");
  const logout = async () => {
    localStorage.clear();
    window.location.reload();
  };
  const information = () => {
    if (parsedData) {
      const { staff_table_uuid, student_table_uuid } = parsedData;
      if (staff_table_uuid) {
        history.push(`/staff/detail/${staff_table_uuid}`);
      } else if (student_table_uuid) {
        history.push(`/student/detail/${student_table_uuid}`);
      }
    }
  };
  const theme = useTheme();
  const [open, setOpen] = React.useState(true);
  const [value, setValue] = React.useState(0);
  const [clickedLink, setClickedLink] = useState(null);
  const [checkClickedLink, setcheckClickedLink] = useState();
  const [checkExpanded, setCheckExpanded] = React.useState();
  /// แก้โช ที่เลือก
  const handleDrawerOpen = (item) => {
    setExpanded("panel0");
    setcheckClickedLink(0);
    setCheckExpanded("panel0");
    setClickedLink(0);
    setOpen(true);
    if (navigations[item] != "" && navigations[item] != undefined) {
      history.push(`${navigations[item].tabs_item[0].title_item[0].to}`);
    }
  };
  const handleDrawerOpenNavBar = (item) => {
    setOpen(true);
  };
  const handleChange = (event, newValue) => {
    setValue(newValue);
  };
  const handleDrawerClose = () => {
    setOpen(false);
    // setValue(0);
  };
  const [expanded, setExpanded] = React.useState();
  const handleChange1 = (panel) => (event, newExpanded) => {
    if (checkExpanded == panel) {
      setClickedLink(checkClickedLink);
      setExpanded(newExpanded ? panel : false);
    } else {
      setClickedLink(null);
      setExpanded(newExpanded ? panel : false);
    }
  };
  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleLinkClick = async (exp, index) => {
    setCheckExpanded(exp);
    setcheckClickedLink(index);
    setClickedLink(index);
    if (clickedLink !== null) {
      await document
        .getElementById(`link-${clickedLink}`)
        .classList.remove("text-red");
    } else {
      document.getElementById(`link-${index}`).classList.add("text-red");
    }
  };

  const [anchorEl, setAnchorEl] = React.useState(null);
  const [mobileMoreAnchorEl, setMobileMoreAnchorEl] = React.useState(null);

  const isMenuOpen = Boolean(anchorEl);
  const isMobileMenuOpen = Boolean(mobileMoreAnchorEl);

  const handleMobileMenuClose = () => {
    setMobileMoreAnchorEl(null);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    handleMobileMenuClose();
  };
  const handleMobileMenuOpen = (event) => {
    toggleSidebar();
    // setMobileMoreAnchorEl(event.currentTarget);
  };

  const menuId = "primary-search-account-menu";
  const renderMenu = (
    <Menu
      style={{ marginTop: "1.5rem" }}
      id={menuId}
      anchorEl={anchorEl}
      anchorOrigin={{
        vertical: "top",
        horizontal: "right",
      }}
      keepMounted
      transformOrigin={{
        vertical: "top",
        horizontal: "right",
      }}
      open={isMenuOpen}
      onClose={handleMenuClose}
    >
      <MenuItem
        onClick={() => {
          information();
          handleMenuClose();
        }}
      >
        ข้อมูลส่วนตัว
      </MenuItem>
      <MenuItem
        onClick={() => {
          window.location.href =
            "https://drive.google.com/drive/folders/1qCJ3cZ-fC7v4Q5-x37Pas3X72_bTOIbY";
        }}
      >
        วิดีโอการใช้งาน
      </MenuItem>
      <MenuItem onClick={logout}>ออกจากระบบ</MenuItem>
    </Menu>
  );
  return (
    <Box sx={{ display: "flex" }}>
      {/* header */}
      <AppBar
        position="fixed"
        open={open}
        style={{ backgroundColor: "#D14D72", height: "3rem" }}
      >
        <Toolbar>
          <IconButton
            style={{ marginBottom: "1rem" }}
            color="inherit"
            aria-label="open drawer"
            onClick={handleDrawerOpenNavBar}
            {...a11yProps(0)}
            edge="start"
            sx={{
              marginRight: 5,
              ...(open && { display: "none" }),
            }}
          >
            <MenuIcon />
          </IconButton>
          <div style={{ marginBottom: "1rem" }}>
            <Link
              style={{
                textDecoration: "none",
                color: "white",
                fontStyle: "italic",
                fontWeight: "700",
                fontSize: "2rem",
              }}
              to="/"
            >
              Big Data{" "}
            </Link>
            <label style={{ fontWeight: "700", fontSize: "1.5rem" }}>
              {"คุณ"} {parsedData && parsedData.first_name}{" "}
              {parsedData && parsedData.last_name}{" "}
              {parsedData && parsedData.role_name}
            </label>
          </div>
          <Box sx={{ flexGrow: 1 }} />
          <Box
            className="p-0"
            sx={{ display: { xs: "none", md: "flex" }, marginRight: "1rem" }}
          >
            <div className="px-2" style={{ marginTop: "-1rem" }}>
              <FormControl sx={{ m: 1, minWidth: 120 }} size="small">
                <Dropdown
                  style={{
                    height: "2.5rem",
                    left: "auto !important",
                    right: 0,
                  }}
                  className={"p-inputtext-sm col-12 p-0"}
                  value={schoolNames || showSchool || ""}
                  options={schoolData}
                  onChange={(e) => {
                    // if(
                    //   e.target.value == "" ||
                    //   e.target.value == null  ||
                    //   e.target.value == undefined ||
                    //   e.target.value == "undefined"
                    //   ){
                    //     localStorage.setItem("check_academic_year_table_uuid", undefined);
                    //     localStorage.setItem("check_year_term", undefined);

                    // }
                    localStorage.setItem(
                      "check_academic_year_table_uuid",
                      undefined
                    );
                    localStorage.setItem("check_year_term", undefined);
                    // console.log("ok");
                    onChangeSchool(e.target.value);
                    setSchoolNames(e.target.value);
                  }}
                  optionLabel="school_name"
                  optionValue="school_table_uuid"
                  placeholder="เลือกโรงเรียน"
                  showClear
                  filter
                  required
                  disabled={
                    schoolData.length == 1 &&
                    role_id != 3 &&
                    role_id != 7 &&
                    role_id != 2
                  }
                />
              </FormControl>
            </div>
            <div className="px-2" style={{ marginTop: "-1rem" }}>
              <FormControl sx={{ m: 1, minWidth: 120 }} size="small">
                <Dropdown
                  style={{
                    height: "2.5rem",
                    left: "auto !important",
                    right: 0,
                  }}
                  className={"p-inputtext-sm col-12 p-0"}
                  value={academicYearNames || showAcademicYear || ""}
                  options={academicYearData}
                  onChange={(e) => {
                    onChangeAcademicYear(e.target.value);
                    setAcademicYearNames(e.target.value);
                  }}
                  // optionLabel="academic_year_name"
                  optionValue="academic_year_table_uuid"
                  optionLabel={(option) =>
                    `${option.academic_year_name}/${option.academic_year_term}`
                  }
                  placeholder="เลือกปีภาคเรียน"
                  showClear
                  filter
                  required
                />
              </FormControl>
            </div>

            <div className="px-1" style={{ marginTop: "-.8rem" }}>
              <IconButton
                size="large"
                aria-label="account of current user"
                aria-controls="menu-appbar"
                aria-haspopup="true"
                onClick={handleMenu}
                color="inherit"
              >
                <AccountCircle />
              </IconButton>
            </div>
          </Box>

          <Box sx={{ display: { xs: "flex", md: "none" } }}>
            <div
              className="px-1"
              style={{ marginTop: "-1rem", marginRight: "-1rem" }}
            >
              <IconButton
                size="large"
                aria-label="show more"
                // aria-controls={mobileMenuId}
                aria-haspopup="true"
                onClick={handleMobileMenuOpen}
                color="inherit"
              >
                <MoreIcon />
              </IconButton>
            </div>
          </Box>
          {/* <Button label="Open Right Sidebar" icon="pi pi-arrow-right" onClick={toggleSidebar} /> */}
          <Sidebar
            visible={visibleRight}
            style={{ marginTop: "6rem", backgroundColor: "", fontFamily: "'TH Sarabun', sans-serif" }}
            position="right"
            baseZIndex={1000}
            onHide={toggleSidebar}
          >
            {/* Add your content here */}
            <div style={{ width: "100%", padding: "0", fontFamily: "'TH Sarabun', sans-serif" }}>
              <Dropdown
                style={{
                  height: "2.5rem",
                  left: "auto !important",
                  right: 0,
                }}
                className={"p-inputtext-sm col-12 p-0"}
                value={schoolNames || showSchool || ""}
                options={schoolData}
                onChange={(e) => {
                  // if(
                  //   e.target.value == "" ||
                  //   e.target.value == null  ||
                  //   e.target.value == undefined ||
                  //   e.target.value == "undefined"
                  //   ){
                  //     localStorage.setItem("check_academic_year_table_uuid", undefined);
                  //     localStorage.setItem("check_year_term", undefined);

                  // }
                  localStorage.setItem(
                    "check_academic_year_table_uuid",
                    undefined
                  );
                  localStorage.setItem("check_year_term", undefined);
                  onChangeSchool(e.target.value);
                  setSchoolNames(e.target.value);
                }}
                optionLabel="school_name"
                optionValue="school_table_uuid"
                placeholder="เลือกโรงเรียน"
                showClear
                filter
                required
                disabled={
                  schoolData.length == 1 && role_id != 3 && role_id != 7
                }
              />
            </div>
            <div style={{ width: "100%", padding: "0", marginTop: "1rem" }}>
              <Dropdown
                style={{
                  height: "2.5rem",
                  left: "auto !important",
                  right: 0,
                }}
                className={"p-inputtext-sm col-12 p-0"}
                value={academicYearNames || showAcademicYear || ""}
                options={academicYearData}
                onChange={(e) => {
                  onChangeAcademicYear(e.target.value);
                  setAcademicYearNames(e.target.value);
                }}
                optionLabel={(option) =>
                  `${option.academic_year_name}/${option.academic_year_term}`
                }
                optionValue="academic_year_table_uuid"
                placeholder="เลือกปีภาคเรียน"
                showClear
                filter
                required
              />
            </div>
            <hr style={{ marginTop: "1rem" }} />
            <MenuItem
              style={{
                marginTop: "1rem",
                height: "2.5rem",
                backgroundColor: "",
              }}
            >
              <AccountCircle />
              <p style={{ paddingTop: "1rem", paddingLeft: "1rem" }}>Profile</p>
            </MenuItem>
            <MenuItem style={{ height: "2.5rem", backgroundColor: "" }}>
              <AccountCircle />
              <p style={{ paddingTop: "1rem", paddingLeft: "1rem" }}>
                My account
              </p>
            </MenuItem>
            <MenuItem
              onClick={logout}
              style={{ height: "2.5rem", backgroundColor: "" }}
            >
              <LogoutIcon />
              <p style={{ paddingTop: "1rem", paddingLeft: "1rem" }}>Logout</p>
            </MenuItem>
          </Sidebar>
        </Toolbar>
      </AppBar>
      {/* {renderMobileMenu} */}

      {renderMenu}
      {/* sidebar */}
      <div>
        <Drawer variant="permanent" open={open}>
          <DrawerHeader
            style={{ paddingBottom: "1rem", justifyContent: "start" }}
          >
            <div style={{ justifyContent: "start" }}>การตั้งค่า</div>
            <IconButton onClick={handleDrawerClose}>
              {theme.direction === "rtl" ? (
                <ChevronRightIcon />
              ) : (
                <ChevronLeftIcon />
              )}
            </IconButton>
          </DrawerHeader>

          <Grid>
            <Grid
              item
              xs={2}
              style={{
                position: "fixed",
                top: 49,
                left: -15,
                backgroundColor: "#D14D72",
              }}
            >
              <Tabs
                orientation="vertical"
                value={value}
                onChange={handleChange}
                style={{ height: "100dvh", width: 75 }}
                open={true}
              >
                {checkSideBar.map((item, index) => {
                  if (
                    navigations[item] != "" &&
                    navigations[item] != undefined
                  ) {
                    return (
                      <Tooltip
                        key={item}
                        title={showTitleSideBar[item]}
                        placement="right"
                      >
                        <Tab
                          key={item}
                          icon={
                            <i
                              className={`pi ${showIconSideBar[item]}`}
                              style={{ color: "white" }}
                            ></i>
                          }
                          style={{
                            backgroundColor:
                              value === item ? "#ff8d8d" : "transparent",
                            color: "white",
                          }}
                          onClick={(e) => handleDrawerOpen(item)}
                          {...a11yProps(item)}
                        />
                      </Tooltip>
                    );
                  } else if (item > 7) {
                    // } else if (item >= 7) {
                    return (
                      <Tooltip
                        key={item}
                        title={showTitleSideBar[item]}
                        placement="right"
                      >
                        <Tab
                          key={item}
                          icon={
                            <i
                              className={`pi ${showIconSideBar[item]}`}
                              style={{ color: "white" }}
                            ></i>
                          }
                          style={{
                            backgroundColor:
                              value === item ? "#ff8d8d" : "transparent",
                            color: "white",
                          }}
                          onClick={(e) => handleDrawerOpen(item)}
                          {...a11yProps(item)}
                        />
                      </Tooltip>
                    );
                  }
                })}
              </Tabs>
            </Grid>
            {/*-----menu-----*/}
            <Grid
              item
              xs={8}
              sx={{ opacity: open ? 2 : 0 }}
              style={{ position: "relative", left: 60, bottom: 16 }}
            >
              <StyledLink>
                {navigations?.map((item, idx) => (
                  <TabPanel value={value} key={idx} index={idx}>
                    {item?.tabs_item.map((data, indicator) => (
                      <Accordion
                        key={indicator}
                        expanded={expanded === `panel${indicator}`}
                        onChange={handleChange1(`panel${indicator}`)}
                      >
                        <AccordionSummary
                          style={{
                            fontSize: "14px",
                            fontWeight: "500",
                            backgroundColor:
                              checkExpanded === `panel${indicator}`
                                ? "PaleVioletRed"
                                : "",
                          }}
                        >
                          <div
                            style={{
                              fontSize: "14px",
                              fontWeight: "500",
                              fontWeight:
                                checkExpanded === `panel${indicator}`
                                  ? "bold"
                                  : "",
                              color:
                                checkExpanded === `panel${indicator}`
                                  ? "white"
                                  : "",
                            }}
                          >
                            {data.title}
                          </div>
                        </AccordionSummary>
                        <AccordionDetails sx={{ p: 0 }}>
                          {data?.title_item?.map((val, index) => (
                            <Link
                              key={index}
                              to={`${val.to}`}
                              id={`link-${index}`}
                              style={{
                                color:
                                  clickedLink === index ? "black" : "black",
                              }}
                              className="no-underline text-xs "
                              onClick={() => {
                                handleLinkClick(`panel${indicator}`, index);
                              }}
                            >
                              <ListItemButton
                                style={{
                                  backgroundColor:
                                    clickedLink === index ? "" : "",
                                  textDecorationLine:
                                    clickedLink === index ? "underline" : "",
                                }}
                                key={index}
                              >
                                <ListItemText
                                  key={index}
                                  primary={`${val.name}`}
                                  primaryTypographyProps={{
                                    sx: {
                                      whiteSpace: "nowrap",
                                      maxWidth: "200px",
                                      overflow: "hidden",
                                      textOverflow: "ellipsis",
                                      fontWeight:
                                        clickedLink === index
                                          ? "bold"
                                          : "normal",
                                      fontFamily: "'TH Sarabun', sans-serif",
                                    },
                                  }}
                                  title={`${val.name}`}
                                />
                              </ListItemButton>
                            </Link>
                          ))}
                        </AccordionDetails>
                      </Accordion>
                    ))}
                  </TabPanel>
                ))}
              </StyledLink>
            </Grid>
          </Grid>
        </Drawer>
      </div>
      {/* content */}
      <Container
        style={{
          maxWidth: "100%",
          backgroundColor: "#f0f0f0",
          // height: "100dvh",
        }}
      >
        <Box component="div" sx={{ flexGrow: 1, p: 2 }}>
          <DrawerHeader />
          <AuthConsumer>
            {({ permissions, user }) => (
              <TheContent PERMISSIONS={permissions} USER={user} />
            )}
          </AuthConsumer>
          <div className="pt-4 justify-content-center flex align-items-center text-sm">
            จำนวนผู้เข้าชม {state.login_data.length} คน
          </div>
          <Copyright sx={{ pt: 1, pb: 4 }} />
        </Box>
      </Container>
    </Box>
  );
};

export default React.memo(TheSidebar);
