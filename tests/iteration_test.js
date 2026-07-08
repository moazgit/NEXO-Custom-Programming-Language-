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
    let x = 18;
    while(x < 25){
        x += 1;
    }
`,"x");

runTest(`
    let x = 18;
    do{
        x += 2;
    }while(x < 25);
`,"x");

runTest(`
    let y = 18;
    for(let i = 1; i <= 12; i += 1){
        y += 1;
    }
`,"y");