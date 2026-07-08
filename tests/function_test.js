const {Parser} = require('../parser');
const {Interpreter} = require('../interpreter');

function runTest(input){
    const parser = new Parser();
    const ast = parser.Parse(input);

    const interpreter = new Interpreter();
    const result = interpreter.interpret(ast.body);
}

runTest(`
    def add(a,b){
        return a + b;
        send("hello");
    }
    let ans = add(18,45);
    send(ans);
`);

runTest(`
    def factorial(a){
        if(a <= 1)return 1;
        else return (a * factorial(a-1));
    }
    let ans = factorial(8);
    send(ans);
`)