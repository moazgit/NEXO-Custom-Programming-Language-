const {Tokenizer} = require("../tokenizer");
const {Parser} = require('../parser');
const {Interpreter} = require('../interpreter');

const program = "let x = 5;";


// this is testing of tokenizer
const tokenizer = new Tokenizer();
tokenizer.init(program);

let token;
while((token = tokenizer.getNextToken())){
    console.log(token);
}


// this is testing of parser

const parser = new Parser();
const ast = parser.Parse(program);
console.log(JSON.stringify(ast,null,2));


// this is testing of interpreter
// const interpreter = new Interpreter();
// const result = interpreter.interpret(ast.body);
// console.log(result);