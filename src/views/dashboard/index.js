import React, { useState, useEffect } from "react";
import { styled, Paper } from "@mui/material/";
import { Col, Row } from "reactstrap";
import { Calendar, Card } from "primereact/";
import LocationCityIcon from "@mui/icons-material/LocationCity";
import ContactEmergencyIcon from "@mui/icons-material/ContactEmergency";
import WcIcon from "@mui/icons-material/Wc";
import { Carousel, CarouselItem, CarouselControl, CarouselIndicators, CarouselCaption } from "reactstrap";
import ArrowForwardIosSharpIcon from "@mui/icons-material/ArrowForwardIosSharp";
import MuiAccordion from "@mui/material/Accordion";
import MuiAccordionSummary from "@mui/material/AccordionSummary";
import MuiAccordionDetails from "@mui/material/AccordionDetails";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import koratpao from "../../image/อบจ.jpg";
import bg1 from "../../assets/image/bg1.jpg";
import bg2 from "../../assets/image/bg2.jpeg";
import bg3 from "../../assets/image/bg3.jpeg";
import bg4 from "../../assets/image/bg4.jpeg";
import { SchoolModel, StaffModel, StudentModel } from "../../models/base";
import EventCalendar from "./components/event-calendar";
const school_model = new SchoolModel();
const staff_model = new StaffModel();
const student_model = new StudentModel();
const serialized = localStorage.getItem("session-user");
let parsedData = null;
if (serialized) {
  parsedData = JSON.parse(serialized);
}

{
  parsedData && parsedData.first_name ? <div>{parsedData.first_name}</div> : <div>Username not found</div>;
}

const items = [
  {
    src: koratpao,
    altText: "",
    caption: "",
    key: 1,
  },
  {
    src: bg1,
    altText: "",
    caption: "",
    key: 2,
  },
  {
    src: bg2,
    altText: "",
    caption: "",
    key: 3,
  },
  {
    src: bg3,
    altText: "",
    caption: "",
    key: 4,
  },
  {
    src: bg4,
    altText: "",
    caption: "",
    key: 5,
  },
];

const Item = styled(Paper)(({ theme }) => ({
  backgroundColor: theme.palette.mode === "dark" ? "#1A2027" : "#fff",
  ...theme.typography.body2,
}));

const Accordion = styled((props) => <MuiAccordion disableGutters elevation={0} square {...props} />)(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,
  "&:not(:last-child)": {
    borderBottom: 0,
  },
  "&:before": {
    display: "none",
  },
}));

const AccordionSummary = styled((props) => <MuiAccordionSummary expandIcon={<ArrowForwardIosSharpIcon sx={{ fontSize: "0.9rem" }} />} {...props} />)(
  ({ theme }) => ({
    backgroundColor: theme.palette.mode === "dark" ? "rgba(255, 255, 255, .05)" : "rgba(0, 0, 0, .03)",
    flexDirection: "row-reverse",
    "& .MuiAccordionSummary-expandIconWrapper.Mui-expanded": {
      transform: "rotate(90deg)",
    },
    "& .MuiAccordionSummary-content": {
      marginLeft: theme.spacing(1),
    },
  })
);

const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({
  padding: theme.spacing(2),
  borderTop: "1px solid rgba(0, 0, 0, .125)",
}));

const Dashboard = (props, args) => {
  const [date, setDate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [student, setStudent] = useState([]);
  const [staff, setStaff] = useState([]);
  const [school, setSchool] = useState([]);
  const [parsedData, setParsedData] = useState(null);
  const [expanded, setExpanded] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const numberStudent = await student_model.getNumberStudentBy();
      const numberStaff = await staff_model.getNumberStaffBy();
      const schoolData = await school_model.getOnlySchoolBy();
      setStudent(numberStudent.data[0]);
      setStaff(numberStaff.data[0]);
      setSchool(schoolData);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const [activeIndex, setActiveIndex] = useState(0);
  const [animating, setAnimating] = useState(false);

  const next = () => {
    if (animating) return;
    const nextIndex = activeIndex === items.length - 1 ? 0 : activeIndex + 1;
    setActiveIndex(nextIndex);
  };

  const previous = () => {
    if (animating) return;
    const nextIndex = activeIndex === 0 ? items.length - 1 : activeIndex - 1;
    setActiveIndex(nextIndex);
  };

  const goToIndex = (newIndex) => {
    if (animating) return;
    setActiveIndex(newIndex);
  };

  const slides = items.map((item) => {
    return (
      <CarouselItem onExiting={() => setAnimating(true)} onExited={() => setAnimating(false)} key={item.src} style={{ maxHeight: "400px" }}>
        <img style={{ width: "100%", height: "23rem" }} src={item.src} alt={item.altText} />
        <CarouselCaption captionText={item.caption} captionHeader={item.caption} />
      </CarouselItem>
    );
  });

  const handleChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };

  useEffect(() => {
    const serialized = localStorage.getItem("session-user");
    if (serialized) {
      const data = JSON.parse(serialized);
      if (data && data.first_name) {
        setParsedData(data);
      } else {
        // console.log("Username not found");
      }
    }
    fetchData();
  }, []);

  return (
    <>
      {/* <Container fixed> */}
        <Card style={{ backgroundColor: "white" }}>
          <Row>
            <Col md={12} className="px-4 pt-3">
              <Row>
                <Col md={12} className="p-1 shadow-6 text-center">
                  <Carousel activeIndex={activeIndex} next={next} previous={previous} {...args}>
                    <CarouselIndicators items={items} activeIndex={activeIndex} onClickHandler={goToIndex} />
                    {slides}
                    <CarouselControl direction="prev" directionText="Previous" onClickHandler={previous} />
                    <CarouselControl direction="next" directionText="Next" onClickHandler={next} />
                  </Carousel>
                </Col>
              </Row>
            </Col>
            <Col md={12} className="px-4 pt-3">
              <Row>
                <Col md={4} className="p-1 text-center">
                  <div style={{ backgroundColor: "Tomato", color: "white" }} className="card flex justify-content-center shadow-6 py-5">
                    <label style={{ fontSize: "1.5rem", fontWeight: "500px" }}>
                      จำนวนโรงเรียน <LocationCityIcon />
                    </label>
                    <label className="font-bold text-xl">{school.number_school || "0"}</label>
                  </div>
                </Col>
                <Col md={4} className="p-1 text-center">
                  <div style={{ backgroundColor: "Orange", color: "white" }} className="card flex justify-content-center shadow-6 py-5">
                    <label style={{ fontSize: "1.5rem", fontWeight: "500px" }}>
                      จำนวนนักเรียน <WcIcon />
                    </label>
                    <label className="font-bold text-xl">{student.number_student || "0"}</label>
                  </div>
                </Col>
                <Col md={4} className="p-1 text-center">
                  <div style={{ backgroundColor: "DodgerBlue", color: "white" }} className="card flex justify-content-center shadow-6 py-5">
                    <label style={{ fontSize: "1.5rem", fontWeight: "500px" }}>
                      จำนวนบุคลากร <ContactEmergencyIcon />
                    </label>
                    <label className="font-bold text-xl">{staff.number_staff || "0"}</label>
                  </div>
                </Col>
                {/* <Col md={3} className='p-1 text-center'>
                                    <div style={{ backgroundColor: "MediumSeaGreen", color: "white" }} className="card flex justify-content-center shadow-6 py-5">
                                        <label style={{ fontSize: "1.5rem", fontWeight: "500px", }}>จำนวนบุคลากร <ContactPhoneIcon /></label>
                                        <label>4</label>
                                    </div>
                                </Col> */}
              </Row>
            </Col>
            <Col md={12} className="px-4 pt-3">
              <Row>
                <Col md={5} className="p-1 text-center">
                  {Object.keys(school?.school || {}).map((group, index) => (
                    <Accordion key={index} expanded={expanded === `panel${index + 1}`} onChange={handleChange(`panel${index + 1}`)}>
                      <AccordionSummary aria-controls={`panel${index + 1}d-content`} id={`panel${index + 1}d-header`}>
                        <Typography>{group}</Typography>
                      </AccordionSummary>
                      {school.school[group]?.map((school, i) => (
                        <AccordionDetails key={i}>
                          <Typography>
                            <a style={{ color: "black", textDecoration: "none" }} href={school.website} target="_blank" rel="noreferrer">
                              {school.school_name}
                            </a>
                          </Typography>
                        </AccordionDetails>
                      ))}
                    </Accordion>
                  ))}
                </Col>
                <Col md={7} className="p-1">
                  <div className="card flex justify-content-center shadow-6">
                    {/* <Calendar value={date} onChange={(e) => setDate(e.value)} inline showWeek /> */}
                      <EventCalendar />
                  </div>
                </Col>
              </Row>
            </Col>
          </Row>
        </Card>
      {/* </Container> */}
    </>
  );
};
export default Dashboard;
