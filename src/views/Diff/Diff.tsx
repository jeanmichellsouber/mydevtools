import { useState } from 'react';
import { Button, TextArea } from '@radix-ui/themes';
import diff from 'fast-diff';
import { BlankWrapper } from '@/components/BlankWrapper';
import { Center } from '@/components/Center';
import { DiffColumns, DiffOutput } from './Diff.styles';

const Diff = () => {
  const [original, setOriginal] = useState('');
  const [modified, setModified] = useState('');
  const [changes, setChanges] = useState<diff.Diff[] | null>(null);

  const renderChanges = (side: 'original' | 'modified') =>
    changes
      ?.filter(([operation]) =>
        side === 'original' ? operation !== diff.INSERT : operation !== diff.DELETE,
      )
      .map(([operation, text], index) =>
        operation === diff.EQUAL ? (
          <span key={index}>{text}</span>
        ) : (
          <mark key={index}>{text.replace(/\n/g, '↵\n')}</mark>
        ),
      );

  return (
    <Center>
      <h1 className="gradientFont1">Diff</h1>
      <p>Compare two text values and review their differences.</p>

      <BlankWrapper>
        <DiffColumns>
          <div>
            <label htmlFor="diff-original">Original text</label>
            <TextArea
              id="diff-original"
              size="3"
              rows={12}
              resize="none"
              value={original}
              placeholder="Paste the original text here"
              onChange={event => {
                setOriginal(event.target.value);
                setChanges(null);
              }}
            />
          </div>
          <div>
            <label htmlFor="diff-modified">Modified text</label>
            <TextArea
              id="diff-modified"
              size="3"
              rows={12}
              resize="none"
              value={modified}
              placeholder="Paste the modified text here"
              onChange={event => {
                setModified(event.target.value);
                setChanges(null);
              }}
            />
          </div>
        </DiffColumns>

        <Button
          size="3"
          className="gradient1"
          disabled={!original && !modified}
          onClick={() => setChanges(diff(original, modified))}
          style={{ marginTop: '20px', width: '100%' }}
        >
          Compare texts
        </Button>

        {changes !== null && (
          <section aria-label="Comparison result">
            <h2 style={{ marginTop: '30px' }}>Comparison result</h2>
            <p role="status">
              {original === modified
                ? 'The texts are identical.'
                : 'The texts are different. Removed text is red; added text is green.'}
            </p>
            {original !== modified && (
              <>
                <p>↵ indicates a changed line break.</p>
                <DiffColumns>
                  <section aria-label="Original differences">
                    <h3>Original text</h3>
                    <DiffOutput $side="original">
                      {original ? renderChanges('original') : '(empty)'}
                    </DiffOutput>
                  </section>
                  <section aria-label="Modified differences">
                    <h3>Modified text</h3>
                    <DiffOutput $side="modified">
                      {modified ? renderChanges('modified') : '(empty)'}
                    </DiffOutput>
                  </section>
                </DiffColumns>
              </>
            )}
          </section>
        )}
      </BlankWrapper>
    </Center>
  );
};

export default Diff;
