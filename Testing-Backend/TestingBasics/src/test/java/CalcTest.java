import com.abes.Calc;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

public class CalcTest {

    Calc calc = new Calc();

    @Test
    public void sumTest(){
        int res = calc.sum(12, 12);
        assertEquals(24, res);
    }

    @Test
    public void subTest(){
        int res = calc.sub(10, 4);
        assertEquals(6, res);
    }

    @Test
    public void mulTest(){
        int res = calc.mul(2, 4);
        assertEquals(8, res);
    }

    @Test
    public void divTest(){
        int res = calc.div(10, 2);
        assertEquals(5, res);
    }
}
