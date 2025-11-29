import React from 'react'
import DataTable from "react-data-table-component";

import { Col, Container, Row } from 'react-bootstrap';
import styles from './Table.module.scss';

const customStylestable = {
    tableWrapper: {
        style: {
            overflow: "auto",
        },
    },
    table: {
        style: {
            backgroundColor: "transparent",
        },
    },
    headCells: {
        style: {
            color: "white",
            fontSize: "14px",
            fontWeight: "bold",
            padding: "20px 15px",
            whiteSpace: "nowrap",
            borderBottom: "1px solid rgba(238, 238, 238, 0.07)",
        },
    },
    header: {
        style: {
            minHeight: "60px",
        },
    },
    rows: {
        style: {
            fontSize: "14px",
            backgroundColor: "#21222d",
            transition: "all 0.25s ease-in-out",
            "&:hover": {
                backgroundColor: "rgba(41, 48, 61, 0.3431372549)", // hover color
            },
        },
    },
    headRow: {
        style: {
            backgroundColor: "#232834",
            color: "#fff",
        },
    },
    cells: {
        style: {
            fontSize: "13px",
            color: "white",
            padding: "20px 15px",
            cursor: "pointer",
            whiteSpace: "nowrap",
            borderBottom: "1px solid rgba(238, 238, 238, 0.06)",
        },
    },
    pagination: {
        style: {
            backgroundColor: "transparent",
            color: "white",
        },
    },
    noData: {
        style: {
            backgroundColor: "transparent",
            color: "white",
            padding: "20px 15px",
        },
    },
};

function TableMain({ data, columns }) {


    return (
        <>
            <section className={`my-4 ${styles.TableMain}`}>
                <Container fluid>
                    <Row>
                        <Col>
                            <div className={styles.containerMain} data-aos="fade-up">
                                <DataTable
                                    customStyles={customStylestable}
                                    columns={columns}
                                    data={data}
                                    pagination
                                    // fixedHeader
                                    // fixedHeaderScrollHeight="400px"
                                    persistTableHead
                                    noDataComponent={
                                        <div>
                                            No records found
                                        </div>
                                    }
                                />
                            </div>
                        </Col>
                    </Row>
                </Container>
            </section>
        </>
    )
}

export default TableMain
