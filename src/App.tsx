import { MainHeader } from './components/MainHeader';
import { NavLink, Route, Routes } from 'react-router-dom';
import CopyCommands from './views/CopyCommands/CopyCommands';
// import Flexplanation from './views/Flexplanation/Flexplanation';
import NotFound from './views/NotFound/NotFound';
import SlugGenerator from './views/SlugGenerator/SlugGenerator';
import Diff from './views/Diff/Diff';
import JsonTool from './views/DeveloperTools/JsonTool';
import EncodingTool from './views/DeveloperTools/EncodingTool';
import RegexTool from './views/DeveloperTools/RegexTool';
import TimestampTool from './views/DeveloperTools/TimestampTool';
import UuidTool from './views/DeveloperTools/UuidTool';
import HashTool from './views/DeveloperTools/HashTool';
import ColorTool from './views/DeveloperTools/ColorTool';
import TextTool from './views/DeveloperTools/TextTool';
import CustomTooltip from './components/CustomTooltip/CustomTooltip';
import 'react-toastify/dist/ReactToastify.css';
import { ToastContainer } from 'react-toastify/unstyled';
import { Slide } from 'react-toastify';
import { GoSmiley } from 'react-icons/go';
import { Main } from './components/Main';
import { HiOutlineCommandLine } from 'react-icons/hi2';
import { AiOutlineDash } from 'react-icons/ai';
import { VscDiff } from 'react-icons/vsc';
import {
  LuBraces,
  LuClock,
  LuCode,
  LuFingerprint,
  LuHash,
  LuPalette,
  LuRegex,
  LuText,
} from 'react-icons/lu';
import { useThemeStore } from './stores/theme.store';
// import { CgDisplayFlex } from 'react-icons/cg';

const App = () => {
  const theme = useThemeStore(state => state.theme);

  return (
    <div className={theme === 'dark' ? 'dark-theme' : 'light-theme'}>
      <MainHeader />
      <Main>
        <aside>
          <nav>
            <ul>
              <li>
                <NavLink to="/">
                  <HiOutlineCommandLine /> Copy Commands
                </NavLink>
              </li>
              <li>
                <NavLink to="/slug-generator">
                  <AiOutlineDash /> Slug Generator
                </NavLink>
              </li>
              <li>
                <NavLink to="/diff">
                  <VscDiff /> Diff
                </NavLink>
              </li>
              <li>
                <NavLink to="/json">
                  <LuBraces /> JSON
                </NavLink>
              </li>
              <li>
                <NavLink to="/encoding">
                  <LuCode /> Encoder / Decoder
                </NavLink>
              </li>
              <li>
                <NavLink to="/regex">
                  <LuRegex /> Regex Tester
                </NavLink>
              </li>
              <li>
                <NavLink to="/timestamp">
                  <LuClock /> Timestamps
                </NavLink>
              </li>
              <li>
                <NavLink to="/uuid">
                  <LuFingerprint /> UUID Generator
                </NavLink>
              </li>
              <li>
                <NavLink to="/hash">
                  <LuHash /> Hash Generator
                </NavLink>
              </li>
              <li>
                <NavLink to="/colors">
                  <LuPalette /> Color Converter
                </NavLink>
              </li>
              <li>
                <NavLink to="/text">
                  <LuText /> Text Formatter
                </NavLink>
              </li>
            </ul>
          </nav>
          <div>
            <p>
              By{' '}
              <a
                className="colorGreen1"
                href="mailto:jeanmichellsouber@gmail.com"
                target="_blank"
              >
                Jean Michell{' '}
                <CustomTooltip content="Say Hi to me, or report a bug!">
                  <GoSmiley />
                </CustomTooltip>
              </a>
              .
            </p>
            <p>
              <small>
                If this app helps you, consider helping me keeping it on air, by{' '}
                <a
                  className="colorGreen1"
                  href="https://www.paypal.com/donate/?hosted_button_id=MMWB2XULZH7LE"
                >
                  making a donation using PayPal
                </a>
                .
              </small>
            </p>
          </div>
        </aside>
        <div className="mainContent">
          <div className="contentWrapper">
            <Routes>
              <Route path="/" element={<CopyCommands />} />
              <Route path="/slug-generator" element={<SlugGenerator />} />
              <Route path="/diff" element={<Diff />} />
              <Route path="/json" element={<JsonTool />} />
              <Route path="/encoding" element={<EncodingTool />} />
              <Route path="/regex" element={<RegexTool />} />
              <Route path="/timestamp" element={<TimestampTool />} />
              <Route path="/uuid" element={<UuidTool />} />
              <Route path="/hash" element={<HashTool />} />
              <Route path="/colors" element={<ColorTool />} />
              <Route path="/text" element={<TextTool />} />
              {/* <Route path="/flexplanation" element={<Flexplanation />} /> */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
        </div>
      </Main>
      <ToastContainer
        position="bottom-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
        transition={Slide}
      />
    </div>
  );
};

export default App;
