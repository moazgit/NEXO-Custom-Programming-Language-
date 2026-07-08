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

// runTest("let x = 18; x = 10;","x");
runTest("let x = 18; let y = x + 2;","y");
// runTest("let x = 18; let y = 45; let sum = x + y;","sum");
// runTest("let z = y + 1;","z");
// runTest("let x = 18; {let y = 45;}","x");
// runTest("let x = 18; let y = 45; y += x;","y");
// runTest("let x = 10; let y = x > 1000;","y");