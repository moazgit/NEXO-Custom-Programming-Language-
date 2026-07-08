const {Tokenizer} = require("./tokenizer");

class Parser{
    constructor(){
        this._string = "";
        this._tokenizer = new Tokenizer();
    }

    Parse(string){
        this._string = string;
        this._tokenizer.init(this._string);
        this._lookahead = this._tokenizer.getNextToken();
        return this.Program();
    }

    Program(){
        return{
            type:"Program",
            body:this.StatementList(),
        }
    }

    StatementList(stopLookAhead){
        const statementList = [];
        while(this._lookahead != null && this._lookahead.type !== stopLookAhead){
            statementList.push(this.Statement());
        }
        return statementList;
    }

    Statement(){
        switch(this._lookahead.type){
            case "let" : return this.VariableStatement();
            case "{" : return this.BlockStatement();
            case "if" : return this.IfStatement();
            case "while" : return this.WhileStatement();
            case "do" : return this.DoWhileStatement();
            case "for" : return this.ForStatement();
            case "def" : return this.FunctionDeclaration();
            case "return" : return this.ReturnStatement();
            default : return this.ExpressionStatement();
        }
    }

    FunctionDeclaration(){
        this._eat("def");
        const funcName = this.Identifier();
        this._eat("(");
        const params = this._lookahead.type != ")" ? this.FormalParameterList() : [];
        this._eat(")");
        const body = this.BlockStatement();
        return{
            type: "FunctionDeclaration",
            funcName,
            params,
            body,
        }
    }

    FormalParameterList(){
        let params = [];
        do{
            params.push(this.Identifier());
        }while(this._lookahead.type === "," && this._eat(","));

        return params;
    }

    ReturnStatement(){
        this._eat("return");
        let argument = this._lookahead.type !== ";" ? this.Expression() : null;
        this._eat(";");
        return{
            type: "ReturnStatement",
            argument,
        }
    }

    ForStatement(){
        this._eat("for");
        this._eat("(");
        let init = this._lookahead.type !== ";" ? this.InitForStatement() : null;
        this._eat(";");
        let test = this._lookahead.type !== ";" ? this.Expression() : null;
        this._eat(";");
        let update = this._lookahead.type !== ")" ? this.Expression() : null;
        this._eat(")");
        let body = this.Statement();
        return{
            type: "ForStatement",
            init,
            test,
            update,
            body,
        }
    }

    InitForStatement(){
        if(this._lookahead.type == "let"){
            return this.VariableStatementInit();
        }
        return this.Expression();
    }

    DoWhileStatement(){
        this._eat("do");
        let body = this.Statement();
        this._eat("while");
        this._eat("(");
        let test = this.Expression();
        this._eat(")");
        this._eat(";");
        return{
            type: "DoWhileStatement",
            body,
            test,
        }
    }

    WhileStatement(){
        this._eat("while");
        this._eat("(");
        let test = this.Expression();
        this._eat(")");
        let body = this.Statement();
        return{
            type: "WhileStatement",
            test,
            body,
        }
    }

    IfStatement(){
        this._eat("if");
        this._eat("(");

        const test = this.Expression();
        this._eat(")");
        const consequent = this.Statement();

        let alternate = null;
        alternate = this._lookahead != null ? this._CheckElifOrElseStatement() : null;

        return{
            type: "IfStatement",
            test,
            consequent,
            alternate,
        }
    }

    _CheckElifOrElseStatement(){
        switch(this._lookahead.type){
            case "elif" : return this.ElifStatement();
            case "else" : return this.ElseStatement();
            default : return null;
        }
    }

    ElifStatement(){
        this._eat("elif");
        this._eat("(");

        const test = this.Expression();
        this._eat(")");
        const consequent = this.Statement();

        let alternate = null;
        alternate = this._lookahead != null ? this._CheckElifOrElseStatement() : null;

        return{
            type: "IfStatement",
            test,
            consequent,
            alternate,
        }
    }

    ElseStatement(){
        this._eat("else");
        return this.Statement();
    }

    BlockStatement(){
        this._eat("{");
        const body = this._lookahead.type !== "}" ? this.StatementList("}") : [];
        this._eat("}");
        return{
            type: "BlockStatement",
            body,
        }
    }

    VariableStatement(){
        const variableStatement = this.VariableStatementInit();
        this._eat(";");

        return variableStatement;
    }

    // let x = 5;
    // let x,y,z = 5;

    VariableStatementInit(){
        this._eat("let");
        const declarations = this.VariableDeclarationList();

        return{
            type: "VariableStatement",
            declarations,
        }
    }

    VariableDeclarationList(){
        const declarations = [];
        do{
            declarations.push(this.VariableDeclaration());
        }while(this._lookahead.type === "," && this._eat(","));

        return declarations;
    }

    VariableDeclaration(){
        const id = this.Identifier();
        const init = this._lookahead.type !== ";" && this._lookahead.type !== ","
                        ? this.VariableInitializer()
                        : null;

        return{
            type: "VariableDeclaration",
            id,
            init,
        }
    }

    VariableInitializer(){
        this._eat("SIMPLE_ASSIGN");
        return this.AssignmentExpression();
    }

    ExpressionStatement(){
        const expression = this.Expression();
        this._eat(";");
        return{
            type:"ExpressionStatement",
            expression,
        }
    }

    Expression(){
        return this.AssignmentExpression();
    }

    AssignmentExpression(){
        let left = this.ConditionalExpression();
        while(this._isAssignmentOperator(this._lookahead.type)){
            const operator = this.AssignmentOperator().value;
            const right = this.ConditionalExpression();

            return{
                type: "AssignmentExpression",
                operator,
                left: this._checkValidAssignmentTarget(left),
                right,
            }
        }
        return left;
    }

    // conditonal expressions
    ConditionalExpression(){
        let test = this.LogicalORExpression();
        if(this._lookahead.type === "?")this._eat("?");
        else return test;

        let consequent = this.Expression();
        this._eat(":");

        let alternate = this.Expression();

        return{
            type: "ConditionalExpression",
            test,
            consequent,
            alternate,
        }
    }

    LogicalORExpression() {
        let left = this.LogicalANDExpression();

        while (this._lookahead.type === "LOGICAL_OR") {
            const operator = this._eat("LOGICAL_OR").value;
            const right = this.LogicalANDExpression();

            return{
                type: "LogicalORExpression",
                operator,
                left,
                right,
            };
        }

        return left;
    }

    LogicalANDExpression() {
        let left = this.EqualityExpression();

        while (this._lookahead.type === "LOGICAL_AND") {
            const operator = this._eat("LOGICAL_AND").value;
            const right = this.EqualityExpression();

            return{
                type: "LogicalANDExpression",
                operator,
                left,
                right,
            };
        }

        return left;
    }

    EqualityExpression() {
        let left = this.RelationalExpression();

        while(this._lookahead.type === "EQUALITY_OPERATOR"){
            const operator = this._eat("EQUALITY_OPERATOR").value;
            const right = this.RelationalExpression();

            return{
                type: "BinaryExpression",
                operator,
                left,
                right,
            };
        }

        return left;
    }

    RelationalExpression() {
        let left = this.AdditiveExpression();

        while(this._lookahead.type == "RELATIONAL_OPERATOR"){
            const operator = this._eat("RELATIONAL_OPERATOR").value;
            const right = this.AdditiveExpression();

            return{
                type: "BinaryExpression",
                operator,
                left,
                right,
            };
        }

        return left;
    }

    AdditiveExpression(){
        let left = this.ModuloExpression();
        while(this._lookahead.type === "ADDITIVE_OPERATOR"){
            const operator = this._eat("ADDITIVE_OPERATOR").value;
            const right = this.ModuloExpression();
            left = {
                type:"BinaryExpression",
                operator,
                left,
                right,
            }
        }
        return left;
    }

    ModuloExpression(){
        let left = this.MultiplicativeExpression();
        while(this._lookahead.type === "MODULO_OPERATOR"){
            const operator = this._eat("MODULO_OPERATOR").value;
            const right = this.MultiplicativeExpression();
            left = {
                type:"BinaryExpression",
                operator,
                left,
                right,
            }
        }
        return left;
    }

    MultiplicativeExpression(){
        let left = this.CallExpression();
        while(this._lookahead.type === "MULTIPLICATIVE_OPERATOR"){
            const operator = this._eat("MULTIPLICATIVE_OPERATOR").value;
            const right = this.CallExpression();
            left = {
                type:"BinaryExpression",
                operator,
                left,
                right,
            }
        }
        return left;
    }

    CallExpression(){
        const calle = this.PrimaryExpression();
        if(this._lookahead.type == "(")return this._callExpression(calle);
        return calle;
    }

    _callExpression(calle){
        let callExpression = {
            type: "CallExpression",
            calle,
            arguments: this.Argument(),
        }
        return callExpression;
    }

    Argument(){
        this._eat("(");
        const argumentList = this._lookahead.type !== ")" ? this.ArgumentList() : null;
        this._eat(")");
        return argumentList;
    }

    ArgumentList(){
        const argumentList = [];
        do{
            argumentList.push(this.Expression());
        }while(this._lookahead.type == "," && this._eat(","));

        return argumentList;
    }

    PrimaryExpression(){
        if(this._isLiteral(this._lookahead.type))return this.Literal();

        switch(this._lookahead.type){
            case "(" : return this.ParanthesizedExpression();
            case "IDENTIFIER" : return this.Identifier();
        }
    }

    ParanthesizedExpression(){
        this._eat("(");
        const expression = this.Expression();
        this._eat(")");
        return expression;
    }

    _isAssignmentOperator(node){
        return node == "SIMPLE_ASSIGN" || node == "COMPLEX_ASSIGN";
    }

    AssignmentOperator(){
        if(this._lookahead.type == "SIMPLE_ASSIGN")return this._eat("SIMPLE_ASSIGN");
        return this._eat("COMPLEX_ASSIGN");
    }

    _checkValidAssignmentTarget(node){
        if(node.type === "Identifier")return node;
        throw new SyntaxError(`Invalid left-hand side in assignment`);
    }

    Identifier(){
        const name = this._eat("IDENTIFIER").value;
        return{
            type: "Identifier",
            name,
        }
    }

    _isLiteral(tokenType){
        return (
            tokenType === "NUMBER" ||
            tokenType === "STRING" ||
            tokenType === "true"   ||
            tokenType === "false"  ||
            tokenType === "null"
        );
    }

    Literal(){
        switch(this._lookahead.type){
            case "NUMBER": return this.NumericLiteral();
            case "STRING": return this.StringLiteral();
            case "true": return this.BooleanLiteral(true);
            case "false": return this.BooleanLiteral(false);
            case "null": return this.NullLiteral();
        }
        throw new SyntaxError(`Literal: unexpected`);
    }

    NumericLiteral(){
        const token = this._eat("NUMBER");
        return{
            type: "NumericLiteral",
            value: Number(token.value),
        }
    }

    StringLiteral(){
        const token = this._eat("STRING");
        return{
            type: "StringLiteral",
            value: (token.value.slice(1,-1)),
        }
    }

    BooleanLiteral(value){
        this._eat(value ? "true" : "false");
        return{
            type: "BooleanLiteral",
            value,
        }
    }

    NullLiteral(){
        this._eat("null");
        return{
            type: "NullLiteral",
            value: null,
        }
    }

    _eat(tokenType){
        const token = this._lookahead;
        if(token == null)throw new SyntaxError(`error at eat`);
        if(token.type !== tokenType)throw new SyntaxError(`Unexpected token: "${token.value}", expected:"${tokenType}"`);
        this._lookahead = this._tokenizer.getNextToken();
        return token;
    }
}

module.exports = {Parser};