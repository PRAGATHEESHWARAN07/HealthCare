-- phpMyAdmin SQL Dump
-- version 3.3.9
-- http://www.phpmyadmin.net
--
-- Host: localhost
-- Generation Time: Oct 04, 2025 at 10:37 AM
-- Server version: 5.5.8
-- PHP Version: 5.3.5

SET SQL_MODE="NO_AUTO_VALUE_ON_ZERO";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8 */;

--
-- Database: `healthcare`
--

-- --------------------------------------------------------

--
-- Table structure for table `allotment`
--

CREATE TABLE IF NOT EXISTS `allotment` (
  `Aid` int(11) NOT NULL AUTO_INCREMENT,
  `Pid` int(11) DEFAULT NULL,
  `Hid` int(11) DEFAULT NULL,
  PRIMARY KEY (`Aid`),
  KEY `Pid` (`Pid`),
  KEY `Hid` (`Hid`)
) ENGINE=InnoDB  DEFAULT CHARSET=latin1 AUTO_INCREMENT=11 ;

--
-- Dumping data for table `allotment`
--

INSERT INTO `allotment` (`Aid`, `Pid`, `Hid`) VALUES
(5, 3, 3),
(7, 5, 4);

-- --------------------------------------------------------

--
-- Table structure for table `hospital`
--

CREATE TABLE IF NOT EXISTS `hospital` (
  `Hid` int(4) NOT NULL AUTO_INCREMENT,
  `Userid` varchar(100) NOT NULL,
  `Pwd` varchar(100) NOT NULL,
  `Hospitalname` varchar(100) NOT NULL,
  `Address` varchar(100) NOT NULL,
  `Mob` varchar(100) NOT NULL,
  `Email` varchar(100) NOT NULL,
  PRIMARY KEY (`Hid`)
) ENGINE=InnoDB  DEFAULT CHARSET=latin1 AUTO_INCREMENT=5 ;

--
-- Dumping data for table `hospital`
--

INSERT INTO `hospital` (`Hid`, `Userid`, `Pwd`, `Hospitalname`, `Address`, `Mob`, `Email`) VALUES
(2, 'psg', '123', 'psg', 'cbe', '9003502338', 'psg@gmail.com'),
(3, 'KMCH', '123', 'KMCH Coimabtore', 'Coimbatore', '9003502338', 'kmch@gmail.com'),
(4, 'Ramakrishna', '123', 'Ramakrishna', 'Coimbatore', '9003502338', 'ascentztech@gmail.com');

-- --------------------------------------------------------

--
-- Table structure for table `patient`
--

CREATE TABLE IF NOT EXISTS `patient` (
  `Pid` int(4) NOT NULL AUTO_INCREMENT,
  `Patientname` varchar(100) NOT NULL,
  `DOB` varchar(100) NOT NULL,
  `Fathername` varchar(100) NOT NULL,
  `Address` varchar(100) NOT NULL,
  `Mob` varchar(100) NOT NULL,
  `Emailid` varchar(100) NOT NULL,
  PRIMARY KEY (`Pid`)
) ENGINE=InnoDB  DEFAULT CHARSET=latin1 AUTO_INCREMENT=9 ;

--
-- Dumping data for table `patient`
--

INSERT INTO `patient` (`Pid`, `Patientname`, `DOB`, `Fathername`, `Address`, `Mob`, `Emailid`) VALUES
(3, 'venket', '1968-09-25', 'manoj', 'Coimabtore', '8524080305', 'venket@gmail.com'),
(5, 'patient', '2025-09-27', 'vv', 'covai', '9003502338	', 'ascentztech@gmail.com');

-- --------------------------------------------------------

--
-- Table structure for table `vaccineschedules`
--

CREATE TABLE IF NOT EXISTS `vaccineschedules` (
  `ScheduleID` int(11) NOT NULL AUTO_INCREMENT,
  `Pid` int(11) NOT NULL,
  `PatientName` varchar(100) NOT NULL,
  `VaccineName` varchar(100) NOT NULL,
  `VaccineDate` date NOT NULL,
  `Description` text,
  `Status` varchar(50) NOT NULL DEFAULT 'Pending',
  `Type` varchar(20) DEFAULT NULL,
  `RescheduleDate` date DEFAULT NULL,
  `Hid` int(11) NOT NULL,
  `HospitalName` varchar(100) NOT NULL,
  PRIMARY KEY (`ScheduleID`)
) ENGINE=InnoDB  DEFAULT CHARSET=latin1 AUTO_INCREMENT=58 ;

--
-- Dumping data for table `vaccineschedules`
--

INSERT INTO `vaccineschedules` (`ScheduleID`, `Pid`, `PatientName`, `VaccineName`, `VaccineDate`, `Description`, `Status`, `Type`, `RescheduleDate`, `Hid`, `HospitalName`) VALUES
(3, 2, 'raju', 'co vacine', '2025-09-28', 'covid-19', 'Vac Done', 'hospital', NULL, 2, 'psg'),
(5, 3, 'venket', 'polio', '2025-09-27', 'polio drops\n', 'Vac Done', NULL, NULL, 3, 'KMCH Coimabtore'),
(10, 5, 'patient', 'polio', '2025-09-30', 'polio', 'Vac Done', 'hospital', '2025-09-30', 4, 'Ramakrishna'),
(11, 4, 'ss', 'polio', '2025-09-30', 'injection', 'Vac Done', 'hospital', '2025-09-30', 4, 'Ramakrishna'),
(12, 2, 'raju', 'polio', '2025-09-30', 'injection', 'Vac Done', 'hospital', '2025-10-10', 2, 'psg'),
(41, 5, 'patient', 'polio', '2025-10-22', 'injection', 'Pending', 'hospital', NULL, 4, 'Ramakrishna'),
(47, 5, 'patient', 'polio', '2025-10-06', 'polio ...?', 'Pending', 'hospital', NULL, 4, 'Ramakrishna'),
(49, 5, 'patient', 'polio', '2025-10-16', 'polio', 'Pending', 'hospital', NULL, 4, 'Ramakrishna'),
(52, 3, 'venket', 'polio', '2025-10-15', 'polio', 'Pending', 'hospital', NULL, 3, 'KMCH Coimabtore'),
(54, 5, 'patient', 'polio', '2025-10-24', 'Sdasaf', 'Vac Done', NULL, NULL, 4, 'Ramakrishna'),
(55, 5, 'patient', 'polio', '2025-10-22', 'f', 'Vac Done', NULL, NULL, 4, 'Ramakrishna'),
(56, 5, 'patient', 'polio', '2025-10-22', 'fever\n', 'Vac Done', NULL, NULL, 4, 'Ramakrishna');

--
-- Constraints for dumped tables
--

--
-- Constraints for table `allotment`
--
ALTER TABLE `allotment`
  ADD CONSTRAINT `allotment_ibfk_1` FOREIGN KEY (`Pid`) REFERENCES `patient` (`Pid`),
  ADD CONSTRAINT `allotment_ibfk_2` FOREIGN KEY (`Hid`) REFERENCES `hospital` (`Hid`);
