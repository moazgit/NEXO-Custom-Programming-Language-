const {Parser} = require('../parser');
const {Interpreter} = require('../interpreter');

function runTest(input,variableToCheck){
    const parser = new Parser();
    const ast = parser.Parse(input);

    const interpreter = new Interpreter();
    const result = interpreter.interpret(ast.body);

    if(variableToCheck){
        try{
            const value = interpreter.global.lookup(variableToCheck);
            console.log(`${variableToCheck} =`,value);
        }catch(e){
            console.error(`${e.message}`);
        }
    }else{
        console.log("Execution result: ",result);
    }
}

runTest(`
    let x = 1;
    let y;
    if(x >= 5){
        y = "greater than 5 or less than 10";
    }elif(x >= 10){
        y = "greater than 10";
    }else{
        y = "less than 5";
    }
`,"y");

runTest(`
    let x = 18;
    let y = 20;
    let z = (x > y) ? "x is greater" : "y is greater" ;
`,"z");