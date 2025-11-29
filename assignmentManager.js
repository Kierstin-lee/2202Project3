//Create an assignment class to manage properties and the grading logic for an assignment
class Assignment {
    #grade = null; //Private grade field

    //Constructor to set the assignment name and assignment status
    constructor(name, status = 'released'){
        this.assignmentName = name;
        this.status = status;
    }

    //Method to set and return the grade and update the status 
    setGrade(newGrade){
        //Check to make sure that 'newGrade' is valid
        if (typeof newGrade === 'number' && newGrade >= 0 && newGrade <= 100){
            this.#grade = newGrade;
            //Update the status based on the grade
            if(this.#grade > 50){
                this.status = 'pass';
            } else {
                this.status = 'fail';
            }
        }
        return this.#grade;
    }
} 

//Create a student class to manage each student and their assignments
class Student {
    numericGrades = {};

    //Constructor to set the values of the student
    constructor(fullName, email, observer = null){
        this.fullName = fullName;
        this.email = email;
        this.assignmentStatuses = [];
        this.overallGrade = null;

        this._observer = observer;
    }

    //Method to set the full name of the student
    setFullName(newFullName){
        this.fullName = newFullName;
    }

    //Method to set the email of the student
    setEmail(newEmail){
        this.email = newEmail
    }

    //Method to update the status and grade of the assignment if the student passed (?)
    updateAssignmentStatus(name, grade){
      let assignment = this.assignmentStatuses.find(a => a.assignmentName === name);

      //Create a new assignment if the entered assignment does not exist
      if(!assignment){
        assignment = new Assignment(name);
        this.assignmentStatuses.push(assignment);

        if (this._observer) this._observer.notify(this.fullName, name, 'released');
      }

      //Set a random numeric grade for the assignment 
      if (grade !== undefined) {
        const numericGrade = assignment.setGrade(grade);
        this.numericGrades[name] = numericGrade;

        if (this._observer) this._observer.notify(this.fullName, name, assignment.status);
        this.getGrade();
      }
    }

    //Method to update the status of an assignment 
    getAssignmentStatus(name){
        const assignment = this.assignmentStatuses.find(a => a.assignmentName === name);

        if (!assignment) return "Hasn't been assigned";

        if (assignment.status === 'pass') return 'Pass';
        if (assignment.status === 'fail') return 'Fail';

        return assignment.status;
    }

    //Method to return the average grade of all the assignments that have grades for the student
    getGrade(){
        const grades = Object.values(this.numericGrades).filter(g => g !== null); //Filter out any ungraded assignments
        
        if (grades.length === 0) {
            this.overallGrade = null;
        } else {
            //Calculate the average grade
            const total = grades.reduce((sum, g) => sum + g, 0);
            this.overallGrade = total / grades.length;
        }
        //Return the average overall grade of the student
        return this.overallGrade;
    }

    //Method to submit an assignment for grading and change the status to "submitted"
    submitAssignment(name){
        //Find the desired assignment
        const assignment = this.assignmentStatuses.find(a => a.assignmentName === name);

        //Make sure the assignment being submitted exists and has not already been graded/submitted
        if (!assignment || assignment.status === 'pass' || assignment.status === 'fail') return;

        //Check if the assignment has been issued a "final reminder" status
        const reminder = assignment.status === 'final reminder';
        
        //Set the status of the assignment to "submitted"
        if (!reminder){
            assignment.status = 'submitted';
            if (this._observer) this._observer.notify(this.fullName, name, 'submitted');
        }

        //Use the Timeout thing to automatically submit after 500 seconds(?) and assign a random grade
        setTimeout(() => {
            if (assignment.status !== 'pass' && assignment.status !== 'fail'){
                const randomGrade = Math.floor(Math.random() * 101);
                this.updateAssignmentStatus(name, randomGrade);
            }

        }, 500);
    }

    //Method to set the status of an assignment to "working" and then submits the assignment
    async startWorking(name){
        let assignment = this.assignmentStatuses.find(a => a.assignmentName === name);

        //If the assignment doesn't exist/has already been graded, exit
        if (!assignment || assignment.status !== 'released') return;

        //set the status to "working"
        assignment.status = 'working';
        if (this._observer) this._observer.notify(this.fullName, name, 'working');

        //Set the timer thing to wait 500 seconds
        await new Promise(resolve => {
            const timerId = setTimeout(resolve, 500);
            assignment.timerId = timerId;
        });

        delete assignment.timerId;

        //Sumbit the assignment after the timer is done if it has not already been submited
        if (assignment.status === 'working' || assignment.status === 'released') {
            this.submitAssignment(name)
        }
    }


}

//Observer Class to manage status change notifications
class Observer {
    notify(studentName, assignmentName, status){
        //Stores the message that will be printed based on the assignment's status
        let message;
        
        //Use a switch statement to pick a notification to display based on the status of the assignment
        switch (status) {
            case 'released':
                message = `Observer → ${studentName}, ${assignmentName} has been released.`;
                break;
            case 'working':
                message = `Observer → ${studentName} is working on ${assignmentName}.`;
                break;
            case 'submitted':
                message = `Observer → ${studentName} has submitted ${assignmentName}.`;
                break;
            case 'pass':
                message = `Observer → ${studentName} has passed ${assignmentName}`;
                break;
            case 'fail':
                message = `Observer → ${studentName} has failed ${assignmentName}`;
                break;
            case 'final reminder':
                message = `Observer → ${studentName}, final reminder for ${assignmentName}.`;
                break;
            default:
                message = `Observer → ${studentName}, ${assignmentName} status change to ${status}`;
                break;
        }
        //Print the required message
        console.log(message);
    }
}

//Create a classList array to hold the students in the class
const classList = [];

//Function to add students to the class
classList.addStudent = function(student){
    this.push(student);
    console.log(`${student.fullName} has been added to the class list`);
};

//Function to remove a student from the class
classList.removeStudent = function(student){
    const index = this.findIndex(s => s.fullName === student.fullName);
    if (index !== -1) {
        this.splice(index, 1);
        console.log(`${student.fullName} has been removed from the classlist.`);
    }
}

//Function to find a student using their full name
classList.findStudentByName = function(studentName){
    return this.find(s => s.fullName === studentName) || null
}

//Function to determine which students have outstanding assignments and which assignments are outstanding
classList.findOutstandingAssignments = function(assignmentName){
   if (assignmentName) {
        return this.filter(student => {
            const assignment = student.assignmentStatuses.find(a => a.assignmentName === assignmentName);
            
            return !assignment || 
                   (assignment.status !== "submitted" && 
                    assignment.status !== "pass" && 
                    assignment.status !== "fail");
        })
        .map(student => student.fullName);

    } else {
        return this.filter(student => student.assignmentStatuses.some(a => 
                (a.status !== "submitted" && 
                 a.status !== "pass" && 
                 a.status !== "fail") && 
                 a.status !== "Hasn't been assigned"
            ))
            .map(student => student.fullName);
    }
};

//Async function to release mulitple assignments to all students in parallel
classList.releaseAssignmentParallel = async function(assignmentNames) {
    const promises = assignmentNames.map(name => {
            const updates = this.map(student => {
                //Make sure each sutend undaptes thier status for the assignment
                return new Promise(resolve => {
                    student.updateAssignmentStatus(name);
                    resolve();
                });
            });
            //Wait for all students to see the assignment
            return Promise.all(updates);
    });
    //Wait for all assignments to be released
    await Promise.all(promises);
};

//Function to send a final reminder for any released assignments and then submit any outstanding assignments that have been issued this reminder
classList.sendReminder = function(assignmentName){
    this.forEach(student => {
        const assignment = student.assignmentStatuses.find(a => a.assignmentName === assignmentName);

        //Make sure the assignment has not already been submitted/graded
        if (!assignment || assignment.status === "submitted" || 
            assignment.status === "pass" || 
            assignment.status === "fail") return;

        //Check if the student is currently working on the assignment
        if (assignment.timerId) {
            clearTimeout(assignment.timerId); //Cancel the auto submit 
            delete assignment.timerId; 
        }

        //Update the status and send the final reminder
        assignment.status = "final reminder";
        if (student._observer) student._observer.notify(student.fullName, assignmentName, "final reminder");

        //Focus submit the assignment
        student.submitAssignment(assignmentName);
    });
};

 // === Example Usage/Test Cases ===

// 1. Setup the Observer
const observer = new Observer();

// 2. Initialize the students
const s1 = new Student("Alice Smith", "alice@example.com", observer);
const s2 = new Student("Bob Jones", "bob@example.com", observer);

// 3. Use ClassList methods
classList.addStudent(s1);
classList.addStudent(s2);

// 4. Release assignments in parallel
classList.releaseAssignmentParallel(["HW1", "Quiz1"]).then(() => {
    console.log("\n--- After Assignment Release ---");

    // 5. Students start working on HW1
    s1.startWorking("HW1"); 
    s2.startWorking("HW1"); 

    // 6. Test Reminder: Send a reminder for HW1 after 200ms
    setTimeout(() => {
        console.log("\n--- Sending Reminder (Should cancel s1's timer) ---");
        classList.sendReminder("HW1"); 
    }, 200);

    // 7. Test Outstanding Assignments
    setTimeout(() => {
        console.log("\n--- Outstanding Assignments (Specific HW1) ---");
        const outstandingHW1 = classList.findOutstandingAssignments("HW1");
        console.log("Outstanding on HW1:", outstandingHW1); 

        console.log("\n--- Outstanding Assignments (Any) ---");
        const outstandingAny = classList.findOutstandingAssignments();
        console.log("Outstanding on ANY:", outstandingAny); 
    }, 800);
});